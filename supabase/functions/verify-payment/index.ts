import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";
import { Resend } from "https://esm.sh/resend@4.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Simple in-memory rate limiting
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 10;

function isRateLimited(identifier: string): boolean {
  const now = Date.now();
  const record = rateLimitMap.get(identifier);
  
  if (!record || now > record.resetTime) {
    rateLimitMap.set(identifier, { count: 1, resetTime: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }
  
  if (record.count >= MAX_REQUESTS_PER_WINDOW) {
    return true;
  }
  
  record.count++;
  return false;
}

function getClientIdentifier(req: Request): string {
  const forwardedFor = req.headers.get("x-forwarded-for");
  const realIp = req.headers.get("x-real-ip");
  const userAgent = req.headers.get("user-agent") || "unknown";
  
  return forwardedFor?.split(",")[0]?.trim() || realIp || `ua-${userAgent.slice(0, 50)}`;
}

// Validate Stripe session ID format
function isValidSessionId(sessionId: string): boolean {
  // Stripe checkout session IDs start with 'cs_' and are 66 characters
  const sessionIdRegex = /^cs_(test_|live_)?[a-zA-Z0-9]{20,100}$/;
  return sessionIdRegex.test(sessionId);
}

async function sendConfirmationEmail(email: string, productName: string, amount: number) {
  const resendApiKey = Deno.env.get("RESEND_API_KEY");
  if (!resendApiKey) {
    console.log("[VERIFY-PAYMENT] RESEND_API_KEY not set, skipping email");
    return;
  }

  const resend = new Resend(resendApiKey);
  const formattedAmount = (amount / 100).toFixed(2).replace(".", ",");

  try {
    const { error } = await resend.emails.send({
      from: "ZeroDymu <onboarding@resend.dev>",
      to: [email],
      subject: "Potwierdzenie zakupu - ZeroDymu",
      html: `
        <!DOCTYPE html>
        <html lang="pl">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f5;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
            <tr>
              <td style="padding: 40px 30px; text-align: center; background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);">
                <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 700;">ZeroDymu</h1>
                <p style="color: #a0aec0; margin: 10px 0 0 0; font-size: 14px;">Twoja droga do wolności</p>
              </td>
            </tr>
            <tr>
              <td style="padding: 40px 30px;">
                <div style="text-align: center; margin-bottom: 30px;">
                  <div style="width: 60px; height: 60px; background: linear-gradient(135deg, #10b981 0%, #059669 100%); border-radius: 50%; display: inline-flex; align-items: center; justify-content: center;">
                    <span style="font-size: 30px;">✓</span>
                  </div>
                </div>
                
                <h2 style="color: #1a202c; margin: 0 0 20px 0; font-size: 24px; text-align: center;">Dziękujemy za zakup!</h2>
                
                <p style="color: #4a5568; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                  Twoja płatność została pomyślnie zrealizowana. Właśnie dołączyłeś do tysięcy osób, które zdecydowały się odzyskać kontrolę nad swoim życiem.
                </p>
                
                <div style="background-color: #f7fafc; border-radius: 8px; padding: 20px; margin: 25px 0;">
                  <h3 style="color: #2d3748; margin: 0 0 15px 0; font-size: 16px;">Szczegóły zamówienia:</h3>
                  <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                    <tr>
                      <td style="color: #718096; padding: 8px 0; font-size: 14px;">Produkt:</td>
                      <td style="color: #2d3748; padding: 8px 0; font-size: 14px; text-align: right; font-weight: 600;">${productName}</td>
                    </tr>
                    <tr>
                      <td style="color: #718096; padding: 8px 0; font-size: 14px;">Kwota:</td>
                      <td style="color: #2d3748; padding: 8px 0; font-size: 14px; text-align: right; font-weight: 600;">${formattedAmount} PLN</td>
                    </tr>
                  </table>
                </div>
                
                <h3 style="color: #2d3748; margin: 25px 0 15px 0; font-size: 18px;">Co dalej?</h3>
                
                <ol style="color: #4a5568; font-size: 15px; line-height: 1.8; padding-left: 20px; margin: 0;">
                  <li style="margin-bottom: 10px;"><strong>Zaloguj się</strong> do swojego konta na naszej platformie</li>
                  <li style="margin-bottom: 10px;"><strong>Przejdź do dashboardu</strong> i rozpocznij pierwszą lekcję</li>
                  <li style="margin-bottom: 10px;"><strong>Nowy moduł</strong> odblokowuje się każdego dnia</li>
                </ol>
                
                <div style="text-align: center; margin-top: 30px;">
                  <a href="https://memphistor.github.io/zeru-smoke-flow/dashboard" style="display: inline-block; background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); color: #ffffff; text-decoration: none; padding: 14px 30px; border-radius: 8px; font-weight: 600; font-size: 16px;">
                    Przejdź do kursu →
                  </a>
                </div>
                
                <p style="color: #718096; font-size: 14px; line-height: 1.6; margin: 30px 0 0 0; text-align: center;">
                  Masz pytania? Napisz do nas na <a href="mailto:kontakt@zerodymu.pl" style="color: #3b82f6;">kontakt@zerodymu.pl</a>
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding: 30px; text-align: center; background-color: #f7fafc; border-top: 1px solid #e2e8f0;">
                <p style="color: #a0aec0; font-size: 12px; margin: 0;">
                  © ${new Date().getFullYear()} ZeroDymu. Wszystkie prawa zastrzeżone.
                </p>
              </td>
            </tr>
          </table>
        </body>
        </html>
      `,
    });

    if (error) {
      console.error("[VERIFY-PAYMENT] Error sending confirmation email:", error);
    } else {
      console.log("[VERIFY-PAYMENT] Confirmation email sent to:", email);
    }
  } catch (emailError) {
    console.error("[VERIFY-PAYMENT] Exception sending email:", emailError);
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Only allow POST requests
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 405,
    });
  }

  const clientId = getClientIdentifier(req);
  
  // Check rate limit
  if (isRateLimited(clientId)) {
    console.log("[VERIFY-PAYMENT] Rate limit exceeded for:", clientId);
    return new Response(JSON.stringify({ error: "Too many requests. Please try again later." }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 429,
    });
  }

  try {
    console.log("[VERIFY-PAYMENT] Function started");

    let body;
    try {
      body = await req.json();
    } catch {
      return new Response(JSON.stringify({ error: "Invalid request body" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      });
    }

    const { session_id } = body;
    
    // Validate session_id
    if (!session_id || typeof session_id !== "string") {
      return new Response(JSON.stringify({ error: "Session ID is required" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      });
    }

    // Validate session_id format
    if (!isValidSessionId(session_id)) {
      console.log("[VERIFY-PAYMENT] Invalid session ID format:", session_id.slice(0, 20));
      return new Response(JSON.stringify({ error: "Invalid session ID format" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      });
    }

    console.log("[VERIFY-PAYMENT] Verifying session:", session_id.slice(0, 20) + "...");

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) {
      throw new Error("Payment configuration error");
    }

    // Initialize Stripe
    const stripe = new Stripe(stripeKey, {
      apiVersion: "2025-08-27.basil",
    });

    // Retrieve the checkout session from Stripe
    let session;
    try {
      session = await stripe.checkout.sessions.retrieve(session_id);
    } catch (stripeError) {
      console.error("[VERIFY-PAYMENT] Stripe error:", stripeError);
      return new Response(JSON.stringify({ error: "Invalid or expired session" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      });
    }
    
    console.log("[VERIFY-PAYMENT] Session status:", session.payment_status);

    if (session.payment_status !== "paid") {
      console.log("[VERIFY-PAYMENT] Payment not completed");
      return new Response(JSON.stringify({ 
        verified: false, 
        status: session.payment_status,
        message: "Payment not completed" 
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    // Payment is verified - now save to database
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    // Get user from auth header if present
    let userId = session.metadata?.user_id;
    const customerEmail = session.customer_details?.email;
    const productName = "ZeroDymu: Kurs rzucania palenia";
    const amount = session.amount_total || 9700;

    // If no user_id in metadata, try to find user by email
    if (!userId && customerEmail) {
      console.log("[VERIFY-PAYMENT] Looking up user by email");
      
      const { data: users } = await supabaseClient.auth.admin.listUsers();
      const existingUser = users?.users?.find(u => u.email === customerEmail);
      
      if (existingUser) {
        userId = existingUser.id;
        console.log("[VERIFY-PAYMENT] Found existing user");
      } else {
        // Create new user account for guest checkout
        console.log("[VERIFY-PAYMENT] Creating new user");
        
        const tempPassword = crypto.randomUUID();
        const { data: newUser, error: createError } = await supabaseClient.auth.admin.createUser({
          email: customerEmail,
          password: tempPassword,
          email_confirm: true,
        });

        if (createError) {
          console.error("[VERIFY-PAYMENT] Error creating user:", createError);
          throw new Error("Failed to create user account");
        }

        userId = newUser.user?.id;
        console.log("[VERIFY-PAYMENT] Created new user");

        // Send password reset email so user can set their password
        const { error: resetError } = await supabaseClient.auth.admin.generateLink({
          type: "recovery",
          email: customerEmail,
        });

        if (resetError) {
          console.error("[VERIFY-PAYMENT] Error sending recovery email:", resetError);
        }
      }
    }

    if (!userId) {
      throw new Error("Could not determine user ID for purchase");
    }

    // Check if purchase already exists
    const { data: existingPurchase } = await supabaseClient
      .from("purchases")
      .select("id")
      .eq("stripe_checkout_session_id", session_id)
      .maybeSingle();

    if (existingPurchase) {
      console.log("[VERIFY-PAYMENT] Purchase already exists");
      return new Response(JSON.stringify({ 
        verified: true,
        already_exists: true,
        user_id: userId,
        email: customerEmail
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    // Insert purchase record
    const { data: purchase, error: insertError } = await supabaseClient
      .from("purchases")
      .insert({
        user_id: userId,
        stripe_checkout_session_id: session_id,
        stripe_customer_id: session.customer as string,
        stripe_payment_intent_id: session.payment_intent as string,
        amount: amount,
        currency: session.currency || "pln",
        status: "completed",
        product_name: productName,
        purchased_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (insertError) {
      console.error("[VERIFY-PAYMENT] Error inserting purchase:", insertError);
      throw new Error("Failed to save purchase");
    }

    console.log("[VERIFY-PAYMENT] Purchase saved");

    // Oznacz kod rabatowy jako wykorzystany
    const usedCode = session.metadata?.discount_code;
    if (usedCode) {
      const { error: redeemError } = await supabaseClient
        .from("discount_codes")
        .update({
          redeemed_at: new Date().toISOString(),
          redeemed_session_id: session_id,
        })
        .eq("code", usedCode)
        .is("redeemed_at", null);

      if (redeemError) {
        console.error("[VERIFY-PAYMENT] Error marking discount as redeemed:", redeemError);
      } else {
        console.log("[VERIFY-PAYMENT] Discount code redeemed:", usedCode);
      }
    }

    // Send confirmation email
    if (customerEmail) {
      await sendConfirmationEmail(customerEmail, productName, amount);
    }

    return new Response(JSON.stringify({ 
      verified: true,
      purchase_id: purchase.id,
      user_id: userId,
      email: customerEmail,
      is_new_user: !session.metadata?.user_id
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("[VERIFY-PAYMENT] Error:", errorMessage);
    
    // Don't expose internal error details
    return new Response(JSON.stringify({ error: "Payment verification failed" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
