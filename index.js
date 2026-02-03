import dotenv from 'dotenv'
dotenv.config()

import { Client, GatewayIntentBits } from 'discord.js';
import { google } from 'googleapis';

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
    ],
});

// Google Sheets (PUBLIC sheet)
const sheets = google.sheets({
    version: 'v4',
    auth: process.env.GOOGLE_API_KEY,
});
const SHEET_ID = process.env.SHEET_ID;
const RANGE = 'A:C'; // Column A = key, Column B = value

async function getPoints(key) {
    const res = await sheets.spreadsheets.values.get({
        spreadsheetId: SHEET_ID,
        range: RANGE,
    });

    const rows = res.data.values;
    if (!rows) return null;

    for (const row of rows) {
        if (!row[1] || !row[2]) continue;

        if (row[1].toLowerCase() === key.toLowerCase()) {
            return row[2];
        }
    }

    return null;
}

client.on('messageCreate', async (message) => {
    if (message.author.bot) return;
    if (!message.content.startsWith('.points')) return;

    const args = message.content.trim().split(/\s+/);
    const key = args[1];

    if (!key) {
        return message.reply('Usage: `.points <name>`');
    }

    try {
        const points = await getPoints(key);

        if (!points) {
            message.reply(`We dont have an entry for your points yet. Join our membership program to gain points and redeem rewards!`);
        } else {
            message.reply(`You currently have **${points} points**.`);
        }
    } catch (err) {
        console.error(err);
        message.reply('Error reading data. Please contact staff.');
    }
});

client.login(process.env.DISCORD_TOKEN);
