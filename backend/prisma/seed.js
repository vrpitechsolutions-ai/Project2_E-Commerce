"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.seedDatabase = seedDatabase;
require("dotenv/config");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function seedDatabase(client = prisma) {
    const email = "client@auraluxe.com";
    const existing = await client.userAccount.findUnique({ where: { email } });
    if (!existing) {
        const passwordHash = await bcryptjs_1.default.hash("StrongPassword123", 12);
        await client.userAccount.create({
            data: {
                fullName: "Aarav Mehta",
                email,
                passwordHash,
                role: "admin",
            },
        });
    }
}
if (require.main === module) {
    seedDatabase()
        .then(async () => {
        await prisma.$disconnect();
    })
        .catch(async (err) => {
        console.error(err);
        await prisma.$disconnect();
        process.exit(1);
    });
}
