const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "public, max-age=3600" },
  });

interface PhotonFeature {
  properties?: {
    housenumber?: string;
    street?: string;
    name?: string;
    city?: string;
    town?: string;
    village?: string;
    district?: string;
    county?: string;
    state?: string;
    postcode?: string;
    countrycode?: string;
  };
}

async function models(make: string, year: string) {
  if (!/^[A-Za-z0-9 .\-]{1,40}$/.test(make) || !/^(19|20)\d{2}$/.test(year)) return json({ results: [] }, 400);
  const url = `https://vpic.nhtsa.dot.gov/api/vehicles/GetModelsForMakeYear/make/${encodeURIComponent(make)}/modelyear/${year}?format=json`;
  const res = await fetch(url, { redirect: "error" });
  if (!res.ok) return json({ results: [] }, 502);
  const data = await res.json();
  const names = new Set<string>();
  for (const r of Array.isArray(data?.Results) ? data.Results : []) {
    if (typeof r?.Model_Name === "string") names.add(r.Model_Name.trim());
  }
  return json({ results: [...names].sort((a, b) => a.localeCompare(b)) });
}

async function address(q: string) {
  const query = q.trim().slice(0, 120);
  if (query.length < 3) return json({ results: [] });
  const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=8&lang=en&lat=28.04&lon=-81.95&layer=house&layer=street`;
  const res = await fetch(url, { redirect: "error", headers: { "User-Agent": "TwofoldDetailing/1.0" } });
  if (!res.ok) return json({ results: [] }, 502);
  const data = await res.json();
  const features: PhotonFeature[] = Array.isArray(data?.features) ? data.features : [];
  const results = features
    .map((f) => f.properties ?? {})
    .filter((p) => p.countrycode === "US" && p.state === "Florida" && (p.street || p.name))
    .map((p) => {
      const street = [p.housenumber, p.street ?? p.name].filter(Boolean).join(" ");
      const city = p.city ?? p.town ?? p.village ?? p.district ?? "";
      return { street, city, zip: (p.postcode ?? "").slice(0, 5), county: p.county ?? "" };
    })
    .filter((r, i, all) => all.findIndex((o) => o.street === r.street && o.city === r.city) === i)
    .slice(0, 5);
  return json({ results });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 200, headers: corsHeaders });
  try {
    const params = new URL(req.url).searchParams;
    const type = params.get("type");
    if (type === "models") return await models(params.get("make") ?? "", params.get("year") ?? "");
    if (type === "address") return await address(params.get("q") ?? "");
    return json({ results: [] }, 400);
  } catch (err) {
    console.error("lookup failed", err);
    return json({ results: [] }, 500);
  }
});
