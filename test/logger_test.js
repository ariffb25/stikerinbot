import { describe, expect, test } from "bun:test";
import { printMessageLog } from "../lib/logger.js";

describe("Message Logger", () => {
    test("mencetak log pesan masuk (inbound) dengan benar", () => {
        let loggedText = "";
        const originalLog = console.log;
        console.log = (...args) => {
            loggedText += args.join(" ") + "\n";
        };

        try {
            printMessageLog({
                key: { id: "IN_001", remoteJid: "12345@s.whatsapp.net", fromMe: false },
                mtype: "conversation",
                text: "halo bot",
                name: "UserA",
                sender: "12345@s.whatsapp.net"
            }, {
                mtype: "conversation",
                senderName: "UserA",
                chatName: "UserA"
            });

            expect(loggedText).toContain("TEXT");
            expect(loggedText).toContain("UserA");
            expect(loggedText).toContain("halo bot");
        } finally {
            console.log = originalLog;
        }
    });

    test("mencetak log pesan keluar bot persis seperti pesan biasa (badge TEXT)", () => {
        let loggedText = "";
        const originalLog = console.log;
        console.log = (...args) => {
            loggedText += args.join(" ") + "\n";
        };

        try {
            printMessageLog({
                key: { id: "OUT_001", remoteJid: "12345-67890@g.us", fromMe: true },
                mtype: "extendedTextMessage",
                text: "Halo ini balasan dari bot!",
                name: "Me (Bot)",
                sender: "628567611130@s.whatsapp.net",
                isGroup: true
            }, {
                mtype: "extendedTextMessage",
                senderName: "Me (Bot)",
                chatName: "Grup Uji Coba"
            });

            expect(loggedText).toContain("TEXT");
            expect(loggedText).not.toContain("OUT:");
            expect(loggedText).toContain("Me (Bot)");
            expect(loggedText).toContain("Grup Uji Coba");
            expect(loggedText).toContain("Halo ini balasan dari bot!");
        } finally {
            console.log = originalLog;
        }
    });

    test("mencetak log pesan media persis seperti biasa (IMAGE dan STICKER tanpa prefix OUT)", () => {
        let loggedText = "";
        const originalLog = console.log;
        console.log = (...args) => {
            loggedText += args.join(" ") + "\n";
        };

        try {
            printMessageLog({
                key: { id: "OUT_IMG_001", remoteJid: "12345@s.whatsapp.net", fromMe: true },
                mtype: "imageMessage",
                text: "gambar keren",
                name: "Me (Bot)",
                sender: "628567611130@s.whatsapp.net"
            });

            expect(loggedText).toContain("IMAGE");
            expect(loggedText).not.toContain("OUT:IMAGE");
            expect(loggedText).toContain("gambar keren");

            printMessageLog({
                key: { id: "OUT_STK_001", remoteJid: "12345@s.whatsapp.net", fromMe: true },
                mtype: "stickerMessage",
                text: "",
                name: "Me (Bot)",
                sender: "628567611130@s.whatsapp.net"
            });

            expect(loggedText).toContain("STICKER");
            expect(loggedText).not.toContain("OUT:STICKER");
            expect(loggedText).toContain("media / non-teks");
        } finally {
            console.log = originalLog;
        }
    });
});
