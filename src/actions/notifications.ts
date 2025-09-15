// src/actions/notifications.ts
'use server';

import { createClient } from '@/supabase/server';

type UserTokenRow = { expo_notification_token: string | null };

async function sendPushNotification({expoPushToken, title, body}: {
  expoPushToken: string;
  title: string;
  body: string;
}) {
  const message = {
    to: expoPushToken,
    sound: 'default',
    title,
    body,
    data: { type: 'ORDER_STATUS_UPDATED' },
  };

  await fetch('https://exp.host/--/api/v2/push/send', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Accept-encoding': 'gzip, deflate',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(message),
  });
}

export const getUserNotificationToken = async (
  userId: string
): Promise<UserTokenRow> => {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('users')
    .select('expo_notification_token')
    .eq('id', userId)
    .single<UserTokenRow>();

  if (error || !data) throw new Error(error?.message || 'User not found');
  return data;
};

export const sendNotification = async (userId: string, status: string) => {
  const tokenData = await getUserNotificationToken(userId);
  if (!tokenData.expo_notification_token) return;
  await sendPushNotification({
    expoPushToken: tokenData.expo_notification_token,
    title: 'Order Status',
    body: `Your order is now ${status}`,
  });
};