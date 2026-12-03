import { siteFooter, siteGithub, siteHandle } from "@/lib/configs/site.config";

const [footerPre, footerPost] = siteFooter.split(siteHandle);

export default function SiteFooter() {
  return (
    <footer className="footer">
      {footerPre}
      <a href={siteGithub} target="_blank" rel="noopener noreferrer">{siteHandle}</a>
      {footerPost}
    </footer>
  );
}
