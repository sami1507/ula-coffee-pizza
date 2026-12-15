import type { GetServerSideProps } from "next";
import Showcase from "../components/Showcase";
export const getServerSideProps: GetServerSideProps = async ({
  req,
  res,
  params,
  query,
}) => {
  const kind = params?.kind ?? "coffee";
  if (kind !== "coffee" && kind !== "pizza") return { notFound: true };
  const lang = (query.lang ?? req.cookies.ulaLang) === "en" ? "en" : "ar";
  if (query.lang === "en" || query.lang === "ar")
    res.setHeader(
      "Set-Cookie",
      "ulaLang=" + lang + "; Path=/; Max-Age=31536000; SameSite=Lax",
    );
  const proto = req.headers["x-forwarded-proto"] === "https" ? "https" : "http";
  return {
    props: {
      kind,
      lang,
      reel: query.mode === "reel",
      origin: proto + "://" + req.headers.host,
    },
  };
};
export default Showcase;
