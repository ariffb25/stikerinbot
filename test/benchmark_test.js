import { describe, it, expect } from "bun:test";
import { getBotSettings, updateBotSettings } from "../lib/settings.js";
import { resolvePhoneNumberFromLid, saveLidPhoneMapping } from "../lib/lid_helper.js";
import { onRichReply, offRichReply, getRichHandler } from "../lib/rich_handler.js";
import { messageCache } from "../lib/message_cache.js";

describe("Performance & Memory Benchmark", () => {
    it("Settings in-memory cache benchmark (10,000 reads)", () => {
        const start = performance.now();
        for (let i = 0; i < 10000; i++) {
            const s = getBotSettings();
            expect(s.autoReadStatus).toBeDefined();
        }
        const duration = performance.now() - start;
        console.log(`\n[BENCHMARK] 10,000 getBotSettings calls: ${duration.toFixed(2)}ms (${(duration / 10000).toFixed(4)}ms/call)`);
        expect(duration).toBeLessThan(2000); // ambang longgar: regresi nyata, bukan benchmark ketat CI
    });

    it("LID cache memory bounding benchmark (10,000 mappings)", () => {
        const initialHeap = process.memoryUsage().heapUsed;
        const start = performance.now();
        for (let i = 0; i < 10000; i++) {
            saveLidPhoneMapping(`123456789${i}@lid`, `6281234567${i}@s.whatsapp.net`);
        }
        const duration = performance.now() - start;
        const finalHeap = process.memoryUsage().heapUsed;
        console.log(`[BENCHMARK] 10,000 LID mappings: ${duration.toFixed(2)}ms`);
        console.log(`[BENCHMARK] Heap delta: ${((finalHeap - initialHeap) / 1024 / 1024).toFixed(2)}MB`);
        expect(duration).toBeLessThan(5000);
    });

    it("Rich reply TTL auto-cleanup benchmark", async () => {
        for (let i = 0; i < 500; i++) {
            onRichReply(`bench:test:${i}`, () => {}, 50); // 50ms TTL
        }
        expect(getRichHandler("bench:test:0")).toBeDefined();
        await new Promise((r) => setTimeout(r, 60));
        expect(getRichHandler("bench:test:0")).toBeUndefined();
    });

    it("SQLite Message Cache write & clean throughput", () => {
        const start = performance.now();
        for (let i = 0; i < 1000; i++) {
            messageCache.save({
                key: { id: `bench_msg_${i}`, remoteJid: "12345@g.us" },
                message: { conversation: `Test benchmark payload ${i}` }
            });
        }
        messageCache.flush();
        const writeDuration = performance.now() - start;
        console.log(`[BENCHMARK] 1,000 SQLite message writes (batch transaction): ${writeDuration.toFixed(2)}ms`);
        expect(writeDuration).toBeLessThan(5000);

        const readStart = performance.now();
        const msg = messageCache.get("bench_msg_500");
        const readDuration = performance.now() - readStart;
        console.log(`[BENCHMARK] Indexed SQLite point-lookup: ${readDuration.toFixed(3)}ms`);
        expect(msg?.message?.conversation).toBe("Test benchmark payload 500");
        expect(readDuration).toBeLessThan(50);
    });
});
