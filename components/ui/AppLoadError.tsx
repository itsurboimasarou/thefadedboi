import Icon from "./Icons";
import { useLocalized } from "@/lib/i18n";
import { appLoadErrorUi as ui } from "@/lib/ui-strings";

interface AppLoadErrorProps {
  onRetry: () => void;
  retrying?: boolean;
  compact?: boolean;
}

export default function AppLoadError({ onRetry, retrying = false, compact = false }: AppLoadErrorProps) {
  const t = useLocalized(ui);
  return (
    <div className={`app-load-error${compact ? " app-load-error--compact" : ""}`} role="alert">
      <Icon name="caution" size={compact ? 28 : 34} className="app-load-error-icon" />
      <p className="app-load-error-title">{t.title}</p>
      <p className="app-load-error-body">{t.body}</p>
      <button type="button" className="btn btn--small" onClick={onRetry} disabled={retrying}>
        <Icon name="circleArrow" size={15} />
        <span className="btn-label">{retrying ? t.retrying : t.tryAgain}</span>
      </button>
    </div>
  );
}
