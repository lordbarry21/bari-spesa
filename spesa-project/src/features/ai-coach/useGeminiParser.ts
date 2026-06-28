import { useState, useEffect } from 'react';
import { getAvailableRoute, markRouteExhausted, markRouteUsed } from '../../lib/supabase';
import type { ParseResult, UseGeminiParserReturn } from './types';

export function useGeminiParser(): UseGeminiParserReturn {
  const envKey = import.meta.env.VITE_GEMINI_API_KEY;
  const [isLoadingKey, setIsLoadingKey] = useState(!envKey);
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    setIsLoadingKey(false);
  }, [envKey]);

  const toggleOnline = () => {
    setIsOnline(prev => !prev);
  };

  const parseOffline = (text: string): ParseResult => {
    const cleanText = text.toLowerCase();
    const numbers = cleanText.match(/\d+/g);
    let amount = 15000;
    if (numbers) {
      const numStr = numbers[0];
      if (cleanText.includes("rb") || cleanText.includes("ribu")) {
        amount = parseInt(numStr) * 1000;
      } else if (cleanText.includes("jt") || cleanText.includes("juta")) {
        amount = parseInt(numStr) * 1000000;
      } else {
        amount = parseInt(numStr);
        if (amount < 1000) amount = amount * 1000;
      }
    } else {
      if(cleanText.includes("gocap")) amount = 50000;
      else if(cleanText.includes("ceban")) amount = 10000;
      else if(cleanText.includes("goceng")) amount = 5000;
      else if(cleanText.includes("cenggo")) amount = 1500;
      else if(cleanText.includes("seceng")) amount = 1000;
      else if(cleanText.includes("nope") || cleanText.includes("noban")) amount = 20000;
    }

    const detectedType = cleanText.match(/dapet|gaji|kiriman|dikasih|nemu|saldo|awal|modal|topup|nabung|nyokap|bokap|ditambah|masuk/) ? "income" : "expense";
    let detectedCategory: ParseResult['category'] = "Leisure";

    if (detectedType === "income") {
      detectedCategory = "Income";
    } else if (cleanText.match(/makan|minum|kopi|boba|starbucks|indomie|burger/)) {
      detectedCategory = "Food & Beverage";
    } else if (cleanText.match(/gojek|grab|bensin|parkir|transport|krl|mrt/)) {
      detectedCategory = "Transport";
    } else if (cleanText.match(/listrik|air|internet|wifi|tagihan|pulsa|kuota/)) {
      detectedCategory = "Bills";
    }

    let detectedVibe = "Santai";
    let generatedComment = "Hmm, oke deh. Transaksi dicatat. [Offline]";
    
    if (detectedType === "income") {
      detectedVibe = "Sultan Mode";
      generatedComment = "Asik cuan masuk! Jangan foya-foya bosqu. [Offline]";
    } else if (amount > 100000 && detectedCategory === "Food & Beverage") {
      detectedVibe = "Impulsif";
      generatedComment = "Waduh, makan elit nabung sulit nih bos? [Offline]";
    } else if (detectedCategory === "Bills") {
      detectedVibe = "Tagihan Wajib";
      generatedComment = "Ikhlasin aja, namanya juga hidup butuh bayar tagihan. [Offline]";
    } else if (amount > 500000) {
      detectedVibe = "Impulsif";
      generatedComment = "Gila mahal amat! Udah mikir 2 kali belum sebelum beli? [Offline]";
    } else {
      detectedVibe = "Hiburan";
      generatedComment = "Boleh lah self-reward dikit-dikit buat ngilangin penat. [Offline]";
    }

    let cleanDescription = text.replace(/[\d.]+/g, "").replace(/ribu|rb|juta|jt/g, "").trim();
    if(!cleanDescription) cleanDescription = "Transaksi Baru";

    return {
      type: detectedType,
      description: cleanDescription,
      amount,
      category: detectedCategory,
      vibe_check: detectedVibe,
      ai_comment: generatedComment
    };
  };

  const parseText = async (text: string, maxRouteRetries = 15): Promise<ParseResult> => {
    if (!isOnline) {
      await new Promise(resolve => setTimeout(resolve, 600));
      return parseOffline(text);
    }

    const systemPrompt = `Kamu adalah kecerdasan buatan parser keuangan bernama Spesa AI. Tugas utama Anda adalah mengolah pesan percakapan kasual bahasa Indonesia mengenai transaksi keuangan harian, lalu mengeluarkan response berupa valid JSON murni tanpa markdown blocks. 

ATURAN PENTING UNTUK DESKRIPSI & KATEGORI:
1. Perbaiki semua typo (salah ketik) pada kalimat user.
2. Persingkat penjelasan/deskripsi menjadi sangat ringkas, rapi, dan padat (maksimal 3-4 kata). Contoh: "abis beli kopi starbuk yg rasa karamel" -> "Starbucks Caramel", "bayar kosan bulan ini" -> "Bayar Kos".
3. Pilih "category" dengan sangat cerdas berdasarkan konteks:
   - "Food & Beverage": Segala jenis makanan, minuman, kafe, warteg, boba, jajan.
   - "Transport": Bensin, parkir, ojek online, tiket pesawat/kereta, servis kendaraan.
   - "Bills": Tagihan wajib (kos/kontrakan, listrik, air, internet, cicilan, pajak).
   - "Leisure": Hiburan, belanja barang konsumtif (baju, sepatu, mainan), langganan streaming (Netflix/Spotify), game, jalan-jalan.
   - "Income": Segala pemasukan uang (gaji, transferan masuk, nemu duit, jualan laku, topup saldo awal).

Format JSON wajib persis: {"type": "expense" | "income", "description": "deskripsi singkat dan rapi", "amount": angka_nominal, "category": "Food & Beverage" | "Transport" | "Bills" | "Leisure" | "Income", "vibe_check": "Impulsif" | "Kebutuhan Pokok" | "Tagihan Wajib" | "Sultan Mode" | "Hiburan", "ai_comment": "Komentar lucu, sarkas, gaya gaul"}`;

    for (let attempt = 0; attempt < maxRouteRetries; attempt++) {
      const route = await getAvailableRoute();
      
      if (!route) {
        console.error('[SPESA_ERROR] No available OpenRouter routes! All models exhausted.');
        alert("⚠️ WARNING: Semua 15 Route OpenRouter gagal. Aplikasi dialihkan paksa ke Mode Offline Dummy. Mohon periksa API Key OpenRouter Anda!");
        return parseOffline(text);
      }

      console.log(`[SPESA_AI] Routing task to ${route.model_name}...`);

      const url = "https://openrouter.ai/api/v1/chat/completions";
      const payload = {
        model: route.model_name,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: text }
        ],
        response_format: { type: "json_object" },
        temperature: 0.2
      };

      try {
        const response = await fetch(url, {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${route.api_key}`,
            "Content-Type": "application/json",
            "HTTP-Referer": "https://spesa.app",
            "X-Title": "Spesa AI"
          },
          body: JSON.stringify(payload)
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          console.error(`[OPENROUTER_ERROR] Route failed (${response.status}):`, errData);
          
          if (response.status === 429 || errData?.error?.message?.toLowerCase().includes('rate limit') || errData?.error?.message?.toLowerCase().includes('exhausted')) {
            await markRouteExhausted(route.id);
          } else {
            // Still mark exhausted to move to the next route on failure
            await markRouteExhausted(route.id);
          }
          await new Promise(resolve => setTimeout(resolve, 500));
          continue;
        }

        const data = await response.json();
        const rawText = data.choices?.[0]?.message?.content;
        
        if (!rawText) {
          throw new Error('Invalid response format from OpenRouter');
        }
        
        // Cari pola {} di dalam text (menangani AI yang cerewet)
        const jsonMatch = rawText.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
          throw new Error('No JSON object found in response');
        }
        
        const result = JSON.parse(jsonMatch[0]);
        
        // Success! Mark route as used to push it to the back of the queue
        await markRouteUsed(route.id);
        return result;
        
      } catch (err: any) {
        console.error(`[OPENROUTER_ERROR] Network/Parsing error:`, err.message);
        await markRouteExhausted(route.id);
        await new Promise(resolve => setTimeout(resolve, 500));
        continue;
      }
    }

    console.error('[SPESA_ERROR] All retries exhausted. Falling back to offline.');
    alert("⚠️ WARNING: Semua 15 Route OpenRouter gagal. Aplikasi dialihkan paksa ke Mode Offline Dummy. Mohon periksa API Key OpenRouter Anda!");
    return parseOffline(text);
  };

  return {
    parseText,
    isOnline,
    toggleOnline,
    isLoadingKey
  };
}
