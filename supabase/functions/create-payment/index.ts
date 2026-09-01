import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Simple in-memory rate limiting (resets on cold start)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 5;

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
  // Use forwarded IP or fallback to a hash of headers
  const forwardedFor = req.headers.get("x-forwarded-for");
  const realIp = req.headers.get("x-real-ip");
  const userAgent = req.headers.get("user-agent") || "unknown";
  
  return forwardedFor?.split(",")[0]?.trim() || realIp || `ua-${userAgent.slice(0, 50)}`;
}

serve(async (req) => {
  // Handle CORS preflight requests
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
    console.log("[CREATE-PAYMENT] Rate limit exceeded for:", clientId);
    return new Response(JSON.stringify({ error: "Too many requests. Please try again later." }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 429,
    });
  }

  const supabaseClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_ANON_KEY") ?? ""
  );

  try {
    console.log("[CREATE-PAYMENT] Function started");

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) {
      throw new Error("Stripe configuration error");
    }

    // Initialize Stripe
    const stripe = new Stripe(stripeKey, {
      apiVersion: "2025-08-27.basil",
    });

    // Try to get authenticated user (optional)
    let user = null;
    let customerId = undefined;
    
    const authHeader = req.headers.get("Authorization");
    if (authHeader) {
      const token = authHeader.replace("Bearer ", "");
      
      // Validate token format (basic check)
      if (token && token.length > 20) {
        const { data } = await supabaseClient.auth.getUser(token);
        user = data.user;
        
        if (user?.email) {
          console.log("[CREATE-PAYMENT] Authenticated user:", user.email);
          
          // Check if a Stripe customer record exists for this user
          const customers = await stripe.customers.list({ email: user.email, limit: 1 });
          
          if (customers.data.length > 0) {
            customerId = customers.data[0].id;
            console.log("[CREATE-PAYMENT] Existing customer found:", customerId);
          }
        }
      }
    } else {
      console.log("[CREATE-PAYMENT] Guest checkout - no authentication");
    }

    // Optional discount code (indywidualny kod użytkownika)
    let discountCode: string | null = null;
    let discountPercent = 0;
    let discountRowId: string | null = null;
    try {
      const body = await req.json().catch(() => ({}));
      const raw = typeof body?.discount_code === "string" ? body.discount_code.trim().toUpperCase() : "";
      if (raw && /^[A-Z0-9-]{4,32}$/.test(raw)) {
        const adminClient = createClient(
          Deno.env.get("SUPABASE_URL") ?? "",
          Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
        );
        const { data: dc } = await adminClient
          .from("discount_codes")
          .select("id, code, discount_percent, redeemed_at, user_id")
          .eq("code", raw)
          .maybeSingle();

        if (!dc) {
          return new Response(JSON.stringify({ error: "Kod rabatowy jest nieprawidłowy" }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            status: 400,
          });
        }
        if (dc.redeemed_at) {
          return new Response(JSON.stringify({ error: "Ten kod rabatowy został już wykorzystany" }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            status: 400,
          });
        }
        if (!user?.id || dc.user_id !== user.id) {
          return new Response(JSON.stringify({ error: "Ten kod rabatowy należy do innego konta" }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            status: 400,
          });
        }
        if (dc.discount_percent > 0) {
          discountCode = dc.code;
          discountPercent = Math.min(90, dc.discount_percent);
          discountRowId = dc.id;
        }
      }
    } catch (_e) {
      // brak body = zakup bez kodu
    }

    // Validate origin header
    const origin = req.headers.get("origin");
    if (!origin) {
      throw new Error("Invalid request origin");
    }

    // Create a one-time payment session
    // For guest checkout, Stripe will collect email in the checkout form
    const sessionConfig: Stripe.Checkout.SessionCreateParams = {
      customer: customerId,
      line_items: [
        {
          price: "price_1SX5eFLxsJHPtak1iKYI9gYX",
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${origin}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}`,
    };

    // Zastosuj zniżkę jako jednorazowy kupon Stripe
    if (discountCode && discountPercent > 0) {
      const coupon = await stripe.coupons.create({
        percent_off: discountPercent,
        duration: "once",
        name: `ZeroDymu ${discountPercent}% (${discountCode})`,
        max_redemptions: 1,
      });
      sessionConfig.discounts = [{ coupon: coupon.id }];
      console.log("[CREATE-PAYMENT] Applied discount:", discountCode, discountPercent);
    }

    // If authenticated user, pre-fill email
    if (user?.email && !customerId) {
      sessionConfig.customer_email = user.email;
    }

    // Add metadata if user is authenticated
    if (user?.id || discountCode) {
      sessionConfig.metadata = {
        ...(user?.id ? { user_id: user.id } : {}),
        ...(discountCode ? { discount_code: discountCode, discount_id: discountRowId ?? "" } : {}),
      };
    }

    const session = await stripe.checkout.sessions.create(sessionConfig);

    console.log("[CREATE-PAYMENT] Checkout session created:", session.id);

    return new Response(JSON.stringify({ url: session.url }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("[CREATE-PAYMENT] Error:", errorMessage);
    
    // Don't expose internal error details to client
    const safeMessage = errorMessage.includes("Stripe") 
      ? "Payment service temporarily unavailable" 
      : errorMessage;
    
    return new Response(JSON.stringify({ error: safeMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
