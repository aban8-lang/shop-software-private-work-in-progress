export async function extractProductsFromImage(base64Image: string, mimeType: string, apiKey: string) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

  const prompt = `
You are a highly accurate data extraction system for a Home Appliance Shop.
I am providing an image of an invoice, inventory list, or product labels.
Extract all products found in the image and return a JSON array of objects.

Follow this strict JSON schema for EACH product object:
{
  "name": "String; The exact product model name. E.g. 'LG Washing Machine 8kg'",
  "category": "String; A general category like 'Washing Machine', 'Refrigerator', 'TV', etc.",
  "serialNumber": "String; The unique serial number (S/N) if visible, otherwise generate one like 'UNKNOWN-XXXXXXXX'",
  "imeiModel": "String; The model number or IMEI, otherwise 'UNKNOWN'",
  "cost": "Number; The original cost price without currency symbols (estimate or leave 0 if not present)",
  "price": "Number; The retail selling price without currency symbols (estimate or leave 0 if not present)",
  "stock": "Number; Quantity of this specific item in the list or invoice (default 1)"
}

Respond ONLY with a valid JSON array. Do not wrap it in markdown. Example:
[
  {
    "name": "Samsung Refrigerator 253L",
    "category": "Refrigerator",
    "serialNumber": "SN-XXXX",
    "imeiModel": "RT28A3453",
    "cost": 20000,
    "price": 25000,
    "stock": 1
  }
]
`;

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              {
                inline_data: {
                  mime_type: mimeType,
                  data: base64Image.split(',')[1] // Strip "data:image/jpeg;base64," prefix
                }
              }
            ]
          }
        ],
        generationConfig: {
          responseMimeType: "application/json"
        }
      })
    });

    if (!response.ok) {
        const errObj = await response.json();
        throw new Error(errObj.error?.message || "Failed to fetch from Gemini API");
    }

    const data = await response.json();
    const resultText = data.candidates[0].content.parts[0].text;
    
    // Safety parse
    const parsed = JSON.parse(resultText);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Gemini Vision API Error:", error);
    throw error;
  }
}
