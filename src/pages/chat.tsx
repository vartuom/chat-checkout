import Head from "next/head";
import { Geist } from "next/font/google";
import {
  BookingChat,
  BookingFlowProvider,
  useBookingFlowContext,
} from "@/components/booking-chat";
import styles from "@/styles/Chat.module.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

function ChatHeader() {
  const { restart } = useBookingFlowContext();

  return (
    <header className={styles.header}>
      <h1>Запись на приём</h1>
      <button type="button" className={styles.restartButton} onClick={restart}>
        Начать сначала
      </button>
    </header>
  );
}

export default function ChatPage() {
  return (
    <>
      <Head>
        <title>Запись на приём</title>
        <meta name="description" content="Чат для записи на медицинскую услугу" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <BookingFlowProvider>
        <div className={`${styles.page} ${geistSans.variable}`}>
          <ChatHeader />
          <main className={styles.main}>
            <BookingChat />
          </main>
        </div>
      </BookingFlowProvider>
    </>
  );
}
