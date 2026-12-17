import SessionChatPage from '@/components/SessionChat/SessionChatPage';
import DashboardWrapper from '@/layout/DashboardWrapper/DashboardWrapper';

const ChatHistory = () => {
  return (
    <DashboardWrapper pageTitle='Chat History' smallPadding>
      <SessionChatPage role='user' />
    </DashboardWrapper>
  );
};

export default ChatHistory;
