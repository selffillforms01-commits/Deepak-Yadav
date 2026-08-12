import express from 'express';
import path from 'path';
import crypto from 'crypto';
import Razorpay from 'razorpay';
import { GoogleGenAI } from '@google/genai';
import { Resend } from 'resend';
import { createServer as createViteServer } from 'vite';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, doc, getDoc, setDoc, collection, getDocs } from 'firebase/firestore';
import firebaseConfig from './firebase-applet-config.json' with { type: 'json' };

// Initialize Firebase in Node environment for backend persistence
const firebaseApp = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = (firebaseConfig.firestoreDatabaseId && firebaseConfig.firestoreDatabaseId !== '(default)')
  ? getFirestore(firebaseApp, firebaseConfig.firestoreDatabaseId)
  : getFirestore(firebaseApp);

const app = express();
const PORT = 3000;

app.use(express.json({
  limit: '10mb',
  verify: (req: any, res, buf) => {
    req.rawBody = buf;
  }
}));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// In-Memory Runtime Store for Razorpay Configuration (Synced with Firestore)
let runtimeRazorpayConfig = {
  enabled: true,
  mode: 'test' as 'test' | 'live',
  keyId: '',
  keySecret: '',
  webhookSecret: '',
};

// Helper to fetch latest Razorpay Config from Firestore
async function getLatestRazorpayKeys() {
  try {
    const docRef = doc(db, 'admin_store', 'sff_admin_settings');
    // Wrap Firestore fetch in a 3-second timeout fallback for server resilience
    const getDocPromise = getDoc(docRef);
    const timeoutPromise = new Promise<null>((resolve) => setTimeout(() => resolve(null), 3000));
    const snapshot = await Promise.race([getDocPromise, timeoutPromise]);
    if (snapshot && snapshot.exists()) {
      const data = snapshot.data();
      const settings = data?.value || {};
      runtimeRazorpayConfig = {
        enabled: settings.razorpayEnabled ?? true,
        mode: settings.razorpayMode || 'test',
        keyId: settings.razorpayKeyId || '',
        keySecret: settings.razorpayKeySecret || '',
        webhookSecret: settings.razorpayWebhookSecret || '',
      };
    }
  } catch (err: any) {
    console.warn('[Server] Notice reading Razorpay config from Firestore:', err?.message || err);
  }
  return runtimeRazorpayConfig;
}

// Initial sync on server bootup
getLatestRazorpayKeys().catch(() => {});

// ==========================================
// API ROUTES
// ==========================================

// 1. GET Razorpay Active Configuration (Public Key ID for Frontend)
app.get('/api/payment/razorpay-config', async (req, res) => {
  const config = await getLatestRazorpayKeys();
  res.json({
    success: true,
    enabled: Boolean(config.enabled && config.keyId && config.keySecret),
    mode: config.mode,
    keyId: config.keyId || '',
    hasKeySecret: Boolean(config.keySecret),
  });
});

// 2. POST Save/Update Razorpay Keys from Admin Panel -> Settings -> My Keys
app.post('/api/admin/razorpay-keys', async (req, res) => {
  try {
    const { razorpayEnabled, razorpayMode, razorpayKeyId, razorpayKeySecret, razorpayWebhookSecret } = req.body;

    const docRef = doc(db, 'admin_store', 'sff_admin_settings');
    const snapshot = await getDoc(docRef);
    const existingVal = snapshot.exists() ? (snapshot.data()?.value || {}) : {};

    const updatedSettings = {
      ...existingVal,
      razorpayEnabled: Boolean(razorpayEnabled),
      razorpayMode: razorpayMode === 'live' ? 'live' : 'test',
      razorpayKeyId: (razorpayKeyId || '').trim(),
      razorpayKeySecret: (razorpayKeySecret || '').trim(),
      razorpayWebhookSecret: (razorpayWebhookSecret || '').trim(),
    };

    const sanitizedSettings = JSON.parse(JSON.stringify(updatedSettings));
    await setDoc(docRef, { value: sanitizedSettings }, { merge: true });

    // Update in-memory runtime config
    runtimeRazorpayConfig = {
      enabled: updatedSettings.razorpayEnabled,
      mode: updatedSettings.razorpayMode,
      keyId: updatedSettings.razorpayKeyId,
      keySecret: updatedSettings.razorpayKeySecret,
      webhookSecret: updatedSettings.razorpayWebhookSecret,
    };

    console.log('[Server] Razorpay keys updated successfully in Admin Settings!');
    res.json({
      success: true,
      message: 'Razorpay Key ID, Secret, and Mode saved successfully to system settings!',
      config: {
        enabled: runtimeRazorpayConfig.enabled,
        mode: runtimeRazorpayConfig.mode,
        keyId: runtimeRazorpayConfig.keyId,
      },
    });
  } catch (err: any) {
    console.error('[Server] Failed to save Razorpay keys:', err);
    res.status(500).json({ success: false, error: err?.message || 'Failed to update Razorpay keys' });
  }
});

// 3. POST Save/Update All System Keys (Razorpay, Gemini, Resend) from Admin Panel -> Settings -> My Keys
app.post('/api/admin/system-keys', async (req, res) => {
  try {
    const {
      razorpayEnabled,
      razorpayMode,
      razorpayKeyId,
      razorpayKeySecret,
      razorpayWebhookSecret,
      geminiApiKey,
      resendApiKey,
      resendFromEmail,
    } = req.body;

    const docRef = doc(db, 'admin_store', 'sff_admin_settings');
    const snapshot = await getDoc(docRef);
    const existingVal = snapshot.exists() ? (snapshot.data()?.value || {}) : {};

    const updatedSettings = {
      ...existingVal,
      razorpayEnabled: Boolean(razorpayEnabled ?? existingVal.razorpayEnabled),
      razorpayMode: razorpayMode === 'live' ? 'live' : 'test',
      razorpayKeyId: (razorpayKeyId ?? existingVal.razorpayKeyId ?? '').trim(),
      razorpayKeySecret: (razorpayKeySecret ?? existingVal.razorpayKeySecret ?? '').trim(),
      razorpayWebhookSecret: (razorpayWebhookSecret ?? existingVal.razorpayWebhookSecret ?? '').trim(),
      geminiApiKey: (geminiApiKey ?? existingVal.geminiApiKey ?? '').trim(),
      resendApiKey: (resendApiKey ?? existingVal.resendApiKey ?? '').trim(),
      resendFromEmail: (resendFromEmail ?? existingVal.resendFromEmail ?? 'onboarding@resend.dev').trim(),
    };

    const sanitizedSettings = JSON.parse(JSON.stringify(updatedSettings));
    await setDoc(docRef, { value: sanitizedSettings }, { merge: true });

    // Update process environment variables for active server sessions
    if (updatedSettings.geminiApiKey) {
      process.env.GEMINI_API_KEY = updatedSettings.geminiApiKey;
    }
    if (updatedSettings.resendApiKey) {
      process.env.RESEND_API_KEY = updatedSettings.resendApiKey;
    }

    console.log('[Server] System Keys (Razorpay, Gemini, Resend) updated successfully!');
    res.json({
      success: true,
      message: 'All API keys (Razorpay, Gemini AI, Resend Email) saved successfully to system settings!',
    });
  } catch (err: any) {
    console.error('[Server] Failed to save system keys:', err);
    res.status(500).json({ success: false, error: err?.message || 'Failed to update system keys' });
  }
});

// 4. POST Verify Gemini API Key
app.post('/api/admin/gemini/test-key', async (req, res) => {
  try {
    const { geminiApiKey } = req.body;
    const apiKey = (geminiApiKey || process.env.GEMINI_API_KEY || '').trim();

    if (!apiKey) {
      return res.status(400).json({
        success: false,
        error: 'Please enter a Gemini API Key to test connection.',
      });
    }

    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: 'Respond with "OK" if active.',
    });

    if (response && response.text) {
      return res.json({
        success: true,
        message: 'Gemini AI API Key verified successfully! Model gemini-2.5-flash is active and responding.',
      });
    } else {
      return res.status(400).json({
        success: false,
        error: 'Gemini API returned empty response. Please check your key permissions.',
      });
    }
  } catch (err: any) {
    console.error('[Server] Gemini Test Key Failed:', err);
    res.status(400).json({
      success: false,
      error: `Gemini Authentication Failed: ${err?.message || 'Invalid Gemini API Key'}. Please check key from Google AI Studio.`,
    });
  }
});

// 5. POST Verify Resend Email API Key
app.post('/api/admin/resend/test-key', async (req, res) => {
  try {
    const { resendApiKey } = req.body;
    const apiKey = (resendApiKey || process.env.RESEND_API_KEY || '').trim();

    if (!apiKey) {
      return res.status(400).json({
        success: false,
        error: 'Please enter a Resend API Key to test connection.',
      });
    }

    const resend = new Resend(apiKey);
    const result = await resend.apiKeys.list();

    if (result && !result.error) {
      return res.json({
        success: true,
        message: 'Resend Email API Key verified successfully! Email service is authenticated.',
      });
    } else if (result && result.error) {
      return res.status(400).json({
        success: false,
        error: `Resend Authentication Failed: ${result.error.message}`,
      });
    }

    res.json({
      success: true,
      message: 'Resend API Key initialized and ready for sending transactional emails.',
    });
  } catch (err: any) {
    console.error('[Server] Resend Test Key Failed:', err);
    res.status(400).json({
      success: false,
      error: `Resend Authentication Failed: ${err?.message || 'Invalid Resend API Key'}. Please check key from Resend Dashboard.`,
    });
  }
});

// 4. POST Create Razorpay Order & Save to Firestore
app.post('/api/payment/razorpay/create-order', async (req, res) => {
  try {
    const config = await getLatestRazorpayKeys();

    if (!config.enabled || !config.keyId || !config.keySecret) {
      return res.status(400).json({
        success: false,
        error: 'Razorpay Payment Gateway is not configured or disabled in Admin Panel -> Settings -> My Keys.',
      });
    }

    const {
      amount,
      currency = 'INR',
      receipt,
      notes = {},
      firebaseUid = '',
      sffUserId = '',
      userName = '',
      userMobile = '',
      userEmail = '',
      serviceName = '',
      serviceRequestId = '',
    } = req.body;

    const amtNum = Number(amount);
    if (isNaN(amtNum) || amtNum <= 0) {
      return res.status(400).json({ success: false, error: 'Invalid payment amount specified.' });
    }

    const fUid = firebaseUid || notes.firebaseUid || '';
    const sUid = sffUserId || notes.sffUserId || '';
    const uName = userName || req.body.applicantName || notes.userName || notes.applicantName || '';
    const uMobile = userMobile || req.body.applicantMobile || notes.userMobile || notes.applicantMobile || '';
    const uEmail = userEmail || req.body.applicantEmail || notes.userEmail || notes.applicantEmail || '';
    const sName = serviceName || req.body.title || notes.serviceName || notes.title || 'SFF Service Application';
    const sReqId = serviceRequestId || req.body.formId || notes.serviceRequestId || notes.formId || '';

    const amountInPaise = Math.round(amtNum * 100);

    const instance = new Razorpay({
      key_id: config.keyId,
      key_secret: config.keySecret,
    });

    const mergedNotes = {
      ...(notes || {}),
      app: 'Self Fill Forms (SFF)',
      firebaseUid: fUid,
      sffUserId: sUid,
      userName: uName,
      serviceName: sName,
      serviceRequestId: sReqId,
    };

    const orderOptions = {
      amount: amountInPaise,
      currency,
      receipt: receipt || `sff_${Date.now()}`,
      notes: mergedNotes,
    };

    const order = await instance.orders.create(orderOptions);

    // Store Order record in Firestore collection `razorpay_orders`
    try {
      await setDoc(doc(db, 'razorpay_orders', order.id), {
        firebaseUid: fUid,
        sffUserId: sUid,
        userName: uName,
        userMobile: uMobile,
        userEmail: uEmail,
        serviceName: sName,
        serviceRequestId: sReqId,
        amount: amtNum,
        razorpayOrderId: order.id,
        paymentStatus: 'Pending',
        createdAt: new Date().toISOString(),
        receipt: order.receipt,
        notes: mergedNotes,
      });
    } catch (dbErr) {
      console.warn('[Server] Failed to save order in Firestore:', dbErr);
    }

    res.json({
      success: true,
      order,
      keyId: config.keyId,
      mode: config.mode,
    });
  } catch (err: any) {
    console.error('[Server] Razorpay Order Creation Error:', err);
    const errMsg = err?.error?.description || err?.message || 'Failed to create Razorpay payment order.';
    res.status(500).json({ success: false, error: errMsg });
  }
});

// 5. POST Verify Razorpay Payment Signature
app.post('/api/payment/razorpay/verify-payment', async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ success: false, error: 'Missing required Razorpay payment response parameters.' });
    }

    const config = await getLatestRazorpayKeys();

    if (!config.keySecret) {
      return res.status(400).json({ success: false, error: 'Razorpay Secret Key missing from system configuration.' });
    }

    const generatedSignature = crypto
      .createHmac('sha256', config.keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (generatedSignature === razorpay_signature) {
      // Update Firestore order status if verified via frontend signature
      await setDoc(
        doc(db, 'razorpay_orders', razorpay_order_id),
        {
          paymentStatus: 'Captured',
          razorpayPaymentId: razorpay_payment_id,
          razorpaySignature: razorpay_signature,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      ).catch(() => {});

      res.json({
        success: true,
        message: 'Payment verified successfully!',
        paymentId: razorpay_payment_id,
        orderId: razorpay_order_id,
      });
    } else {
      res.status(400).json({
        success: false,
        error: 'Razorpay payment signature verification failed. Possible payload tampering.',
      });
    }
  } catch (err: any) {
    console.error('[Server] Razorpay Verification Error:', err);
    res.status(500).json({ success: false, error: err?.message || 'Payment signature verification error.' });
  }
});

// 6. POST Razorpay Webhook Handler (Secured with Webhook Secret HMAC SHA-256)
app.post('/api/payment/razorpay/webhook', async (req: any, res) => {
  try {
    const signature = (req.headers['x-razorpay-signature'] as string) || '';

    if (!signature) {
      console.warn('[Webhook] Request rejected: missing x-razorpay-signature header.');
      return res.status(400).json({ success: false, error: 'Missing x-razorpay-signature header' });
    }

    const config = await getLatestRazorpayKeys();

    if (!config.webhookSecret) {
      console.warn('[Webhook] Request rejected: razorpayWebhookSecret is not configured in Admin Settings.');
      return res.status(400).json({
        success: false,
        error: 'Razorpay Webhook Secret not configured in Admin Panel -> Settings -> My Keys.',
      });
    }

    // Verify HMAC SHA-256 Signature using raw body buffer
    const rawBodyBuffer = req.rawBody || Buffer.from(JSON.stringify(req.body || {}));
    const expectedSignature = crypto
      .createHmac('sha256', config.webhookSecret)
      .update(rawBodyBuffer)
      .digest('hex');

    if (expectedSignature !== signature) {
      console.warn('[Webhook] Request rejected: HMAC signature mismatch.');
      return res.status(400).json({ success: false, error: 'Invalid webhook signature' });
    }

    const body = req.body || {};
    const event = body.event || 'unknown.event';
    const payload = body.payload || {};

    // Prevent duplicate webhook processing using Razorpay Event ID
    const eventId = body.event_id || body.id || payload?.payment?.entity?.id || `evt_${Date.now()}`;
    const processedRef = doc(db, 'processed_webhook_events', eventId);
    const processedSnap = await getDoc(processedRef);

    if (processedSnap.exists()) {
      console.log(`[Webhook] Event ${eventId} (${event}) already processed. Skipping duplicate.`);
      return res.status(200).json({ success: true, message: 'Event already processed' });
    }

    // Save event ID in deduplication collection
    await setDoc(processedRef, {
      eventId,
      event,
      processedAt: new Date().toISOString(),
    });

    const paymentEntity = payload?.payment?.entity || {};
    const orderEntity = payload?.order?.entity || {};
    const refundEntity = payload?.refund?.entity || {};

    const razorpayOrderId = paymentEntity.order_id || orderEntity.id || '';
    const razorpayPaymentId = paymentEntity.id || refundEntity.payment_id || '';

    // Fetch order record from Firestore
    let orderDocData: any = null;
    if (razorpayOrderId) {
      try {
        const orderSnap = await getDoc(doc(db, 'razorpay_orders', razorpayOrderId));
        if (orderSnap.exists()) {
          orderDocData = orderSnap.data();
        }
      } catch (e) {
        console.warn('[Webhook] Notice fetching razorpay_orders record:', e);
      }
    }

    // User & Request Identification
    const firebaseUid = orderDocData?.firebaseUid || paymentEntity?.notes?.firebaseUid || '';
    const sffUserId = orderDocData?.sffUserId || paymentEntity?.notes?.sffUserId || '';
    const userName = orderDocData?.userName || paymentEntity?.notes?.userName || paymentEntity?.notes?.applicantName || paymentEntity?.email || 'Citizen User';
    const userMobile = orderDocData?.userMobile || paymentEntity?.notes?.userMobile || paymentEntity?.contact || '';
    const userEmail = orderDocData?.userEmail || paymentEntity?.notes?.userEmail || paymentEntity?.email || '';
    const serviceName = orderDocData?.serviceName || paymentEntity?.notes?.serviceName || 'SFF Service Request';
    const serviceRequestId = orderDocData?.serviceRequestId || paymentEntity?.notes?.serviceRequestId || '';
    const amount = orderDocData?.amount || (paymentEntity?.amount ? paymentEntity.amount / 100 : 0);

    // Map status from webhook event
    let paymentStatus = 'Pending';
    if (event === 'payment.captured' || event === 'order.paid') {
      paymentStatus = 'Captured';
    } else if (event === 'payment.failed') {
      paymentStatus = 'Failed';
    } else if (event === 'refund.processed') {
      paymentStatus = 'Refunded';
    } else {
      paymentStatus = paymentEntity.status || 'Processed';
    }

    const timestamp = new Date().toISOString();

    // 1. Update Order doc in Firestore
    if (razorpayOrderId) {
      await setDoc(
        doc(db, 'razorpay_orders', razorpayOrderId),
        {
          paymentStatus,
          razorpayPaymentId,
          razorpaySignature: signature,
          paymentTime: timestamp,
          eventType: event,
          updatedAt: timestamp,
        },
        { merge: true }
      ).catch(() => {});
    }

    // 2. Save Payment doc in Firestore `razorpay_payments`
    const paymentDocId = razorpayPaymentId || (razorpayOrderId ? `pay_ord_${razorpayOrderId}` : `pay_${Date.now()}`);
    await setDoc(
      doc(db, 'razorpay_payments', paymentDocId),
      {
        firebaseUid,
        sffUserId,
        userName,
        userMobile,
        userEmail,
        serviceName,
        serviceRequestId,
        amount,
        razorpayOrderId,
        razorpayPaymentId,
        paymentStatus,
        eventType: event,
        paymentTime: timestamp,
        updatedAt: timestamp,
        rawPayloadSummary: {
          event,
          status: paymentEntity.status,
          method: paymentEntity.method,
          bank: paymentEntity.bank,
          wallet: paymentEntity.wallet,
          vpa: paymentEntity.vpa,
          error_code: paymentEntity.error_code,
          error_description: paymentEntity.error_description,
        },
      },
      { merge: true }
    ).catch(() => {});

    // 3. Update Related Service Request Status (if formId / serviceRequestId exists)
    if (serviceRequestId) {
      try {
        const formRef = doc(db, 'admin_store', 'sff_admin_forms');
        const formSnap = await getDoc(formRef);
        if (formSnap.exists()) {
          const currentForms: any[] = formSnap.data()?.value || [];
          const updatedForms = currentForms.map((f) => {
            if (f.id === serviceRequestId || f.formNumber === serviceRequestId) {
              return {
                ...f,
                paymentStatus: paymentStatus === 'Captured' ? 'Paid' : paymentStatus,
                status: paymentStatus === 'Captured' ? 'Pending' : f.status,
                remarks: `${f.remarks || ''} | Razorpay Webhook: ${event} (${paymentStatus}). Payment ID: ${razorpayPaymentId}`,
                updatedAt: timestamp,
              };
            }
            return f;
          });
          await setDoc(formRef, { value: updatedForms, updatedAt: timestamp }, { merge: true });
        }
      } catch (fErr) {
        console.warn('[Webhook] Error updating service request form:', fErr);
      }
    }

    // 4. Create Payment Audit Log Entry
    const auditId = `AUDIT-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    await setDoc(
      doc(db, 'payment_audit_logs', auditId),
      {
        id: auditId,
        eventId,
        eventType: event,
        razorpayOrderId,
        razorpayPaymentId,
        firebaseUid,
        sffUserId,
        userName,
        userMobile,
        userEmail,
        serviceName,
        serviceRequestId,
        amount,
        paymentStatus,
        timestamp,
        payloadSummary: {
          event,
          orderId: razorpayOrderId,
          paymentId: razorpayPaymentId,
          amount,
          email: userEmail,
          mobile: userMobile,
          status: paymentStatus,
        },
      }
    ).catch(() => {});

    // 5. Real-Time Admin Panel Notification
    try {
      const notifRef = doc(db, 'admin_store', 'sff_admin_notifications');
      const notifSnap = await getDoc(notifRef);
      const existingNotifs: any[] = notifSnap.exists() ? notifSnap.data()?.value || [] : [];

      const newAdminNotif = {
        id: `NOTIF-RZP-${Date.now()}`,
        title:
          paymentStatus === 'Captured'
            ? `🚨 Razorpay Payment Received: ₹${amount} - ${serviceName}`
            : paymentStatus === 'Failed'
            ? `❌ Razorpay Payment Failed: ₹${amount} - ${serviceName}`
            : `↩️ Razorpay Payment Refunded: ₹${amount} - ${serviceName}`,
        message: `User: ${userName} (SFF ID: ${sffUserId || 'N/A'}, Mobile: ${userMobile || 'N/A'}) | Service: ${serviceName} | Amount: ₹${amount} | Status: ${paymentStatus} | Payment ID: ${razorpayPaymentId || 'N/A'} | Time: ${new Date().toLocaleString('en-IN')}`,
        targetAudience: 'Admins Only',
        priority: paymentStatus === 'Captured' ? 'High' : 'Medium',
        sentDate: timestamp,
        status: 'Sent',
        createdBy: 'Razorpay Webhook Engine',
      };

      existingNotifs.unshift(newAdminNotif);
      await setDoc(notifRef, { value: existingNotifs, updatedAt: timestamp }, { merge: true });

      // Add financial ledger transaction if payment captured
      if (paymentStatus === 'Captured') {
        const txnRef = doc(db, 'admin_store', 'sff_admin_transactions');
        const txnSnap = await getDoc(txnRef);
        const existingTxns: any[] = txnSnap.exists() ? txnSnap.data()?.value || [] : [];

        existingTxns.unshift({
          id: `TXN-RZP-${Date.now()}`,
          type: 'Credit',
          amount: Number(amount),
          category: 'Service Fee',
          description: `Razorpay Webhook Payment for "${serviceName}" from ${userName} (${sffUserId || firebaseUid})`,
          applicantId: sffUserId || firebaseUid,
          applicantName: userName,
          applicantMobile: userMobile,
          paymentMethod: 'Razorpay Gateway',
          utrNumber: razorpayPaymentId,
          date: timestamp,
          status: 'Completed',
          remarks: `Razorpay Webhook Confirmed. Payment ID: ${razorpayPaymentId}, Order ID: ${razorpayOrderId}`,
        });

        await setDoc(txnRef, { value: existingTxns, updatedAt: timestamp }, { merge: true });
      }
    } catch (aErr) {
      console.warn('[Webhook] Error updating admin notifications/transactions:', aErr);
    }

    // 6. User App Notification
    const targetUserDocId = firebaseUid || sffUserId || userEmail || userMobile;
    if (targetUserDocId) {
      try {
        const userNotifRef = doc(db, 'notifications', `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`);
        await setDoc(userNotifRef, {
          userId: targetUserDocId,
          title:
            paymentStatus === 'Captured'
              ? `✅ Payment Successful for ${serviceName}`
              : paymentStatus === 'Failed'
              ? `❌ Payment Failed for ${serviceName}`
              : `↩️ Refund Processed for ${serviceName}`,
          message:
            paymentStatus === 'Captured'
              ? `Your payment of ₹${amount}/- for "${serviceName}" was captured successfully via Razorpay (Payment ID: ${razorpayPaymentId}). Our team will fulfill your request.`
              : paymentStatus === 'Failed'
              ? `Your payment attempt of ₹${amount}/- for "${serviceName}" failed. Please retry from the Services menu or contact support.`
              : `A refund of ₹${amount}/- for "${serviceName}" was processed (Payment ID: ${razorpayPaymentId}).`,
          type: paymentStatus === 'Captured' ? 'success' : 'error',
          read: false,
          createdAt: timestamp,
          serviceName,
          razorpayPaymentId,
          razorpayOrderId,
        });
      } catch (uErr) {
        console.warn('[Webhook] Error creating user notification:', uErr);
      }
    }

    console.log(`[Webhook] Event ${event} for order ${razorpayOrderId} processed successfully (${paymentStatus}).`);
    res.status(200).json({
      success: true,
      message: `Webhook event ${event} processed successfully`,
      orderId: razorpayOrderId,
      paymentId: razorpayPaymentId,
      status: paymentStatus,
    });
  } catch (err: any) {
    console.error('[Webhook] Error handling webhook event:', err);
    res.status(500).json({ success: false, error: err?.message || 'Webhook internal processing error' });
  }
});

// 7. GET Payment Audit Logs for Admin Panel
app.get('/api/admin/payment-audit-logs', async (req, res) => {
  try {
    const snap = await getDocs(collection(db, 'payment_audit_logs'));
    const logs: any[] = [];
    snap.forEach((d) => {
      logs.push(d.data());
    });
    logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    res.json({ success: true, count: logs.length, logs });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Failed to fetch audit logs' });
  }
});

// ==========================================
// VITE / STATIC SERVING MIDDLEWARE
// ==========================================
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Server] SFF Application & Razorpay Gateway listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
