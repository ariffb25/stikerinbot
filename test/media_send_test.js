import { describe, expect, test } from "bun:test";
import axios from "axios";
import fs from "fs";
import path from "path";

describe("Media Sending & URL Resolution", () => {
    // Helper resolve media yang sama dengan index.js & jadibot_zapo.js (Streaming-first)
    const resolveMediaSource = async (mediaInput, defaultMime = '') => {
        if (!mediaInput) return { media: null, mimetype: defaultMime };
        if (Buffer.isBuffer(mediaInput) || mediaInput instanceof Uint8Array) {
            return { media: mediaInput, mimetype: defaultMime };
        }
        if (typeof mediaInput === 'object' && typeof mediaInput.pipe === 'function') {
            return { media: mediaInput, mimetype: defaultMime };
        }
        if (typeof mediaInput === 'object' && mediaInput.url) {
            const res = await axios.get(mediaInput.url, { responseType: 'stream', timeout: 30000 });
            const mime = res.headers?.['content-type']?.split(';')?.[0] || defaultMime;
            return { media: res.data, mimetype: mime };
        }
        if (typeof mediaInput === 'string') {
            if (mediaInput.startsWith('http://') || mediaInput.startsWith('https://')) {
                const res = await axios.get(mediaInput, { responseType: 'stream', timeout: 30000 });
                const mime = res.headers?.['content-type']?.split(';')?.[0] || defaultMime;
                return { media: res.data, mimetype: mime };
            }
            if (fs.existsSync(mediaInput)) {
                return { media: mediaInput, mimetype: defaultMime };
            }
        }
        return { media: mediaInput, mimetype: defaultMime };
    };

    test("resolves Buffer media directly without downloading", async () => {
        const buf = Buffer.from("image_data_test");
        const res = await resolveMediaSource(buf, "image/jpeg");
        expect(Buffer.isBuffer(res.media)).toBe(true);
        expect(res.media.toString()).toBe("image_data_test");
        expect(res.mimetype).toBe("image/jpeg");
    });

    test("resolves local file path directly if file exists", async () => {
        const testFile = path.join(process.cwd(), "package.json");
        const res = await resolveMediaSource(testFile, "application/json");
        expect(res.media).toBe(testFile);
        expect(res.mimetype).toBe("application/json");
    });

    test("resolves remote URL into Readable stream (streaming-first, zero-copy RAM)", async () => {
        const server = Bun.serve({
            port: 0,
            fetch() {
                return new Response("fake_image_binary_content", {
                    headers: { "Content-Type": "image/jpeg" }
                });
            }
        });
        const mockUrl = `http://localhost:${server.port}/test.jpg`;
        const res = await resolveMediaSource({ url: mockUrl }, "image/jpeg");
        server.stop();

        expect(typeof res.media.pipe).toBe("function");
        expect(res.mimetype).toBe("image/jpeg");
    });

    test("resolves raw URL string into Readable stream", async () => {
        const server = Bun.serve({
            port: 0,
            fetch() {
                return new Response("fake_video_content", {
                    headers: { "Content-Type": "video/mp4" }
                });
            }
        });
        const mockUrl = `http://localhost:${server.port}/test.mp4`;
        const res = await resolveMediaSource(mockUrl, "video/mp4");
        server.stop();

        expect(typeof res.media.pipe).toBe("function");
        expect(res.mimetype).toBe("video/mp4");
    });
});
