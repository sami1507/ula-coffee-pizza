import { Html, Head, Main, NextScript } from "next/document";
export default function Document(props: {
  __NEXT_DATA__: { props: { pageProps: { lang: string } } };
}) {
  const en = props.__NEXT_DATA__.props.pageProps.lang === "en";
  return (
    <Html lang={en ? "en" : "ar"} dir={en ? "ltr" : "rtl"}>
      <Head />
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
