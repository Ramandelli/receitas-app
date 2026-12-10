import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const AI_API_KEY = Deno.env.get("AI_API_KEY");
    if (!AI_API_KEY) {
      throw new Error("AI_API_KEY is not configured");
    }

    const { recipes } = await req.json();

    if (!recipes || !Array.isArray(recipes) || recipes.length === 0) {
      return new Response(JSON.stringify({ translated: [] }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Build a compact representation for translation
    const toTranslate = recipes.map((r: any, i: number) => ({
      i,
      name: r.name,
      preparation: r.preparation?.substring(0, 1500) || "",
      ingredients: (r.ingredients || []).map((ing: any) => ing.name),
    }));

    const prompt = `Translate the following recipe data from English to Brazilian Portuguese (pt-BR). Return ONLY a valid JSON array with the same structure. Keep proper nouns and measurements. Be natural, not literal.

Input:
${JSON.stringify(toTranslate)}

Return format: [{"i": 0, "name": "translated name", "preparation": "translated preparation", "ingredients": ["translated ingredient 1", ...]}]`;

    const response = await fetch(
      "https://ai.gateway.lovable.dev/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${AI_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages: [
            {
              role: "system",
              content:
                "You are a professional translator specializing in culinary content. Translate from English to Brazilian Portuguese. Return only valid JSON, no markdown.",
            },
            { role: "user", content: prompt },
          ],
        }),
      }
    );

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Try again later." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const errText = await response.text();
      console.error("AI gateway error:", response.status, errText);
      throw new Error("AI translation failed");
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || "[]";

    // Parse the JSON from the AI response
    let translated;
    try {
      // Remove markdown code fences if present
      const cleaned = content.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      translated = JSON.parse(cleaned);
    } catch {
      console.error("Failed to parse AI response:", content);
      translated = [];
    }

    // Merge translations back into recipes
    const result = recipes.map((recipe: any, idx: number) => {
      const t = translated.find((tr: any) => tr.i === idx);
      if (!t) return recipe;

      const translatedIngredients = recipe.ingredients?.map(
        (ing: any, ingIdx: number) => ({
          ...ing,
          name: t.ingredients?.[ingIdx] || ing.name,
        })
      );

      return {
        ...recipe,
        name: t.name || recipe.name,
        preparation: t.preparation || recipe.preparation,
        ingredients: translatedIngredients || recipe.ingredients,
      };
    });

    return new Response(JSON.stringify({ translated: result }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("translate-recipes error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
