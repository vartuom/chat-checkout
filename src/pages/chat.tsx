import Head from "next/head";
import { Geist } from "next/font/google";
import styles from "@/styles/Chat.module.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export default function ChatPage() {
  return (
    <>
      <Head>
        <title>Chat</title>
        <meta name="description" content="Chat checkout" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <div className={`${styles.page} ${geistSans.variable}`}>
        <header className={styles.header}>
          <h1>Chat</h1>
        </header>
        <main className={styles.main}>
          <div className={styles.messages}>
            <div className={styles.placeholder}>
              Сообщений пока нет — здесь будет чат
            </div>
          </div>
          <form className={styles.inputArea} onSubmit={(e) => e.preventDefault()}>
            <input
              className={styles.input}
              type="text"
              placeholder="Напишите сообщение..."
              disabled
              aria-label="Сообщение"
            />
            <button className={styles.sendButton} type="submit" disabled>
              Отправить
            </button>
          </form>
        </main>
      </div>
    </>
  );
}
