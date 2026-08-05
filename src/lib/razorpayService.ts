import { adminStore } from '../components/admin/adminStore';

export interface RazorpayPaymentOptions {
  amount: number; // in INR (e.g. 30 or 150 or 500)
  title: string;
  description?: string;
  applicantName?: string;
  applicantEmail?: string;
  applicantMobile?: string;
  firebaseUid?: string;
  sffUserId?: string;
  serviceRequestId?: string;
  notes?: Record<string, string>;
}

interface RazorpayPaymentResponse {
  success: boolean;
  paymentId?: string;
  orderId?: string;
  signature?: string;
  error?: string;
}

/**
 * Dynamically loads official Razorpay Checkout SDK Script (https://checkout.razorpay.com/v1/checkout.js)
 */
export function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') {
      resolve(false);
      return;
    }

    if ((window as any).Razorpay) {
      resolve(true);
      return;
    }

    const existingScript = document.getElementById('razorpay-checkout-sdk');
    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(true));
      existingScript.addEventListener('error', () => resolve(false));
      return;
    }

    const script = document.createElement('script');
    script.id = 'razorpay-checkout-sdk';
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

/**
 * Fetches current Razorpay gateway status and Key ID.
 * Reads dynamically from server config or adminStore.
 */
export async function getActiveRazorpayConfig(): Promise<{
  enabled: boolean;
  mode: 'test' | 'live';
  keyId: string;
}> {
  const adminSettings = adminStore.getSettings();

  try {
    const res = await fetch('/api/payment/razorpay-config');
    if (res.ok) {
      const data = await res.json();
      if (data.keyId) {
        return {
          enabled: Boolean(data.enabled),
          mode: data.mode || adminSettings.razorpayMode || 'test',
          keyId: data.keyId,
        };
      }
    }
  } catch {
    // Fallback to client-side adminStore
  }

  return {
    enabled: Boolean(adminSettings.razorpayEnabled && adminSettings.razorpayKeyId),
    mode: adminSettings.razorpayMode || 'test',
    keyId: adminSettings.razorpayKeyId || '',
  };
}

/**
 * Triggers official Razorpay Payment Modal for any transaction.
 * Uses Key ID & Secret saved in Admin Panel -> Settings -> My Keys.
 */
export async function processRazorpayPayment(
  options: RazorpayPaymentOptions
): Promise<RazorpayPaymentResponse> {
  const scriptLoaded = await loadRazorpayScript();
  if (!scriptLoaded) {
    return {
      success: false,
      error: 'Failed to load Razorpay Checkout SDK. Please check your internet connection.',
    };
  }

  const settings = adminStore.getSettings();
  let keyId = settings.razorpayKeyId || '';
  let orderId = '';
  let isServerCreated = false;

  // Attempt server-side order creation
  try {
    const orderRes = await fetch('/api/payment/razorpay/create-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        amount: options.amount,
        currency: 'INR',
        receipt: `sff_${Date.now()}`,
        firebaseUid: options.firebaseUid || '',
        sffUserId: options.sffUserId || '',
        userName: options.applicantName || '',
        userMobile: options.applicantMobile || '',
        userEmail: options.applicantEmail || '',
        serviceName: options.title || '',
        serviceRequestId: options.serviceRequestId || '',
        notes: {
          ...(options.notes || {}),
          serviceName: options.title,
          firebaseUid: options.firebaseUid || '',
          sffUserId: options.sffUserId || '',
          applicantName: options.applicantName || '',
          serviceRequestId: options.serviceRequestId || '',
        },
      }),
    });

    if (orderRes.ok) {
      const orderData = await orderRes.json();
      if (orderData.success && orderData.order) {
        orderId = orderData.order.id;
        keyId = orderData.keyId || keyId;
        isServerCreated = true;
      }
    }
  } catch (err) {
    console.warn('[RazorpayService] Server order creation fallback to direct SDK modal:', err);
  }

  if (!keyId) {
    return {
      success: false,
      error: 'Razorpay Gateway is not configured! Please enter your Razorpay Key ID and Secret in Admin Panel -> Settings -> My Keys.',
    };
  }

  return new Promise((resolve) => {
    const razorpayOptions = {
      key: keyId,
      amount: Math.round(options.amount * 100), // in paise
      currency: 'INR',
      name: settings.appName || 'SELF FILL FORMS (SFF)',
      description: options.title || 'Official Service Application Fee',
      image: settings.appLogoUrl || '/sff-logo.svg',
      order_id: orderId || undefined, // empty if client fallback
      prefill: {
        name: options.applicantName || 'Valued Citizen',
        email: options.applicantEmail || 'citizen@selffillforms.in',
        contact: options.applicantMobile || '',
      },
      notes: options.notes || {
        merchant: settings.paymentMerchantName || 'DEEPAK YADAV',
      },
      theme: {
        color: '#f59e0b', // SFF Golden Amber Accent
      },
      modal: {
        ondismiss: function () {
          resolve({
            success: false,
            error: 'Payment popup was closed before completion by the user.',
          });
        },
      },
      handler: async function (response: any) {
        const paymentId = response.razorpay_payment_id;
        const resOrderId = response.razorpay_order_id || orderId;
        const signature = response.razorpay_signature;

        // If order was created by server, verify payment signature
        if (isServerCreated && signature) {
          try {
            const verifyRes = await fetch('/api/payment/razorpay/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: resOrderId,
                razorpay_payment_id: paymentId,
                razorpay_signature: signature,
              }),
            });

            if (verifyRes.ok) {
              const verifyData = await verifyRes.json();
              if (verifyData.success) {
                resolve({
                  success: true,
                  paymentId,
                  orderId: resOrderId,
                  signature,
                });
                return;
              }
            }
          } catch (err) {
            console.warn('[RazorpayService] Verification API call issue, proceeding with paymentId:', err);
          }
        }

        // Direct success if paymentId received from SDK
        resolve({
          success: true,
          paymentId,
          orderId: resOrderId,
          signature,
        });
      },
    };

    try {
      const rzp = new (window as any).Razorpay(razorpayOptions);

      rzp.on('payment.failed', function (response: any) {
        const errDetails = response.error?.description || 'Razorpay payment transaction failed.';
        resolve({
          success: false,
          error: errDetails,
        });
      });

      rzp.open();
    } catch (e: any) {
      resolve({
        success: false,
        error: e?.message || 'Failed to launch Razorpay payment window.',
      });
    }
  });
}
