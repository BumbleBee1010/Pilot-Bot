import { App } from "@slack/bolt";
import { config } from "dotenv";

config();

const app = new App({
    token: process.env.SLACK_BOT_TOKEN!,
    signingSecret: process.env.SLACK_SIGNING_SECRET!,
});

(async () => {
  const { user_id: botId } = await app.client.auth.test();

  app.event('member_joined_channel', async ({ event, say }) => {
    if (event.channel === process.env.CHANNEL_ID!) {
      await say(`<@${event.user}>`);
    }
  });

  app.event('app_mention', async ({ event, say }) => {
    await say(`Hello, <@${event.user}>`);
  });

  app.message(async ({ message, say }) => {
    if (
      'thread_ts' in message &&
      'parent_user_id' in message &&
      message.parent_user_id === botId &&
      message.user !== botId
    ) {
      await say({
        text: `<@${message.user}>, thanks for your input!`,
        thread_ts: message.thread_ts,
      });
    }
  });

  app.event('reaction_added', async ({ event, say }) => {
    if (event.item.type === 'message' && event.item_user === botId && event.user !== botId) {
      await say({
        text: `<@${event.user}>, thanks for your feedback!`,
        thread_ts: event.item.ts,
      });
    }
  });

  await app.start(process.env.PORT || 3000);
  app.logger.info('Your Slack bot is running!');
})();
