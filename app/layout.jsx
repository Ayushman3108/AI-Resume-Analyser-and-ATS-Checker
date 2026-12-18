import "../styles.css";
import "../react/react.css";

export const metadata = {
  title: "Clearpath | Resume match lab",
  description: "A private, offline-friendly resume and ATS practice analyzer.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
