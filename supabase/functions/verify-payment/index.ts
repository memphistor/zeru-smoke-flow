import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("[VERIFY-PAYMENT] Function started");

    const { session_id } = await req.json();
    
    if (!session_id) {
      throw new Error("Session ID is required");
    }

    console.log("[VERIFY-PAYMENT] Verifying session:", session_id);

    // Initialize Stripe
    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2025-08-27.basil",
    });

    // Retrieve the checkout session from Stripe
    const session = await stripe.checkout.sessions.retrieve(session_id);
    
    console.log("[VERIFY-PAYMENT] Session status:", session.payment_status);
    console.log("[VERIFY-PAYMENT] Customer email:", session.customer_details?.email);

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

    // If no user_id in metadata, try to find user by email
    if (!userId && customerEmail) {
      console.log("[VERIFY-PAYMENT] Looking up user by email:", customerEmail);
      
      const { data: users } = await supabaseClient.auth.admin.listUsers();
      const existingUser = users?.users?.find(u => u.email === customerEmail);
      
      if (existingUser) {
        userId = existingUser.id;
        console.log("[VERIFY-PAYMENT] Found existing user:", userId);
      } else {
        // Create new user account for guest checkout
        console.log("[VERIFY-PAYMENT] Creating new user for:", customerEmail);
        
        const tempPassword = crypto.randomUUID();
        const { data: newUser, error: createError } = await supabaseClient.auth.admin.createUser({
          email: customerEmail,
          password: tempPassword,
          email_confirm: true,
        });

        if (createError) {
          console.error("[VERIFY-PAYMENT] Error creating user:", createError);
          throw new Error(`Failed to create user: ${createError.message}`);
        }

        userId = newUser.user?.id;
        console.log("[VERIFY-PAYMENT] Created new user:", userId);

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
      console.log("[VERIFY-PAYMENT] Purchase already exists:", existingPurchase.id);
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
        amount: session.amount_total || 9700,
        currency: session.currency || "pln",
        status: "completed",
        product_name: "ZeroDymu: Kurs rzucania palenia",
        purchased_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (insertError) {
      console.error("[VERIFY-PAYMENT] Error inserting purchase:", insertError);
      throw new Error(`Failed to save purchase: ${insertError.message}`);
    }

    console.log("[VERIFY-PAYMENT] Purchase saved:", purchase.id);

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
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
