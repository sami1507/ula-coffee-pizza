import type { AppProps } from "next/app";
import "@fontsource-variable/manrope";
import "@fontsource-variable/alexandria";
import "@fontsource-variable/noto-sans-arabic";
import "@fontsource-variable/playfair-display";
import "../common.css";
import "../coffee.css";
import "../pizza.css";
export default function App({ Component, pageProps }: AppProps) {
  return <Component {...pageProps} />;
}
