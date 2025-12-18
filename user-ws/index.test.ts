import { describe, test, expect } from "bun:test";

const Backend_URL1 = "ws://localhost:8080";
const Backend_URL2 = "ws://localhost:8081";

describe("Chat Application", () => {
    test("message send from room1 reaches another participant in room1", async () => {
        const ws1 = new WebSocket(Backend_URL1);
        const ws2 = new WebSocket(Backend_URL2);

        await new Promise<void>((resolve, reject) => {
            let count = 0;
            ws1.onopen = () => {
                count = count + 1;
                if (count === 2) {
                    resolve();
                }
            }

            ws2.onopen = () => {
                count = count +1;
                if (count === 2) {
                    resolve();
                }
            }
        })

        console.log("Both ws are connected");

        ws1.send(JSON.stringify({
            type: "join-room",
            room: "room1"
        }))

        ws2.send(JSON.stringify({
            type: "join-room",
            room: "room1"
        }))

        await new Promise<void>((resolve) => {
            ws2.onmessage = ({data}) => {
                const parsedData = JSON.parse(data);
                expect(parsedData.type === "chat");
                expect(parsedData.message === "Hello from ws1");
                resolve();
            }

            ws1.send(JSON.stringify({
                type: "chat",
                room: "room1",
                message: "Hello from ws1"
            }))
        })
        
    })
})