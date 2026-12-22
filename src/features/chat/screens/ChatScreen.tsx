import { MessageCircle } from 'lucide-react-native';
import { useEffect } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, EmptyState, LoadingView, Screen } from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { spacing } from '@/theme';

import { ChatComposer } from '../components/ChatComposer';
import { ChatHeader } from '../components/ChatHeader';
import { ChatJobBar } from '../components/ChatJobBar';
import { DayChip } from '../components/DayChip';
import { MessageBubble } from '../components/MessageBubble';
import { useChatMessages, useMarkChatRead, useSendMessage } from '../hooks/useChat';
import { buildChatItems, type ChatListItem } from '../utils/chatItems';

type Props = RootStackScreenProps<'Chat'>;

/** One-to-one chat with a worker or machine owner (design screen 81). */
export function ChatScreen({ navigation, route }: Props) {
  const { t } = useTranslation();
  const { peer, job } = route.params;
  const { data: messages, isPending, isError } = useChatMessages(peer.id);
  const send = useSendMessage(peer.id);
  const { mutate: markRead } = useMarkChatRead(peer.id);

  const hasUnread = messages?.some(message => !message.fromMe && message.readAt === null);
  useEffect(() => {
    if (hasUnread) {
      markRead();
    }
  }, [hasUnread, markRead]);

  const items = messages ? buildChatItems(messages) : [];

  return (
    <Screen edges={[]} header={<ChatHeader peer={peer} onBack={navigation.goBack} />}>
      {job ? (
        <ChatJobBar job={job} onViewJob={() => navigation.navigate('MyJobs')} />
      ) : null}

      {isPending ? (
        <LoadingView />
      ) : isError ? (
        <EmptyState icon={MessageCircle} title={t('chat.loadFailed')} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={MessageCircle}
          title={t('chat.emptyTitle', { name: peer.name })}
          body={t('chat.emptyBody')}
        />
      ) : (
        <FlatList
          data={items}
          inverted
          keyExtractor={item => item.key}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
        />
      )}

      {send.isError ? (
        <View style={styles.error}>
          <AppText variant="caption" color="danger" align="center">
            {t('chat.sendFailed')}
          </AppText>
        </View>
      ) : null}
      <ChatComposer onSend={send.mutateAsync} sending={send.isPending} />
    </Screen>
  );
}

function renderItem({ item }: { item: ChatListItem }) {
  return item.type === 'day' ? (
    <DayChip date={item.date} />
  ) : (
    <MessageBubble message={item.message} />
  );
}

const styles = StyleSheet.create({
  list: {
    padding: spacing.lg,
    gap: spacing.sm,
  },
  error: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xs,
  },
});
