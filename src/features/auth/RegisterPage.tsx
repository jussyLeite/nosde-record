import { useState, type FormEvent } from "react";
import styles from "./RegisterPage.module.css";
import nosdelogo  from "../../assets/images/logo2.png";

export type AccountRole = "LISTENER" | "ARTIST";
export type GenderOption =
  | "MALE"
  | "FEMALE";

export interface RegisterPayload {
  email: string;
  password: string;
  name: string;
  role: AccountRole;
  birthDate: string; // YYYY-MM-DD
  gender: GenderOption;
  marketingOptIn: boolean;
  shareDataOptIn: boolean;
  artistProfile?: {
    stageName: string;
    bio?: string;
  };
}

interface RegisterFormState {
  email: string;
  password: string;
  name: string;
  role: AccountRole;
  stageName: string;
  bio: string;
  day: string;
  month: string;
  year: string;
  gender: GenderOption;
  marketingOptIn: boolean;
  shareDataOptIn: boolean;
  acceptedTerms: boolean;
}

export type OAuthProvider = "google" | "apple";

interface RegisterPageProps {
  onSubmitRegister?: (payload: RegisterPayload) => Promise<void>;
  onOAuthRegister?: (provider: OAuthProvider) => Promise<void> | void;
  onNavigateLogin?: () => void;
}

const INITIAL_STATE: RegisterFormState = {
  email: "",
  password: "",
  name: "",
  role: "LISTENER",
  stageName: "",
  bio: "",
  day: "",
  month: "",
  year: "",
  gender: "MALE",
  marketingOptIn: false,
  shareDataOptIn: false,
  acceptedTerms: false,
};

const MONTHS = [
  { value: "01", label: "Janeiro" },
  { value: "02", label: "Fevereiro" },
  { value: "03", label: "Março" },
  { value: "04", label: "Abril" },
  { value: "05", label: "Maio" },
  { value: "06", label: "Junho" },
  { value: "07", label: "Julho" },
  { value: "08", label: "Agosto" },
  { value: "09", label: "Setembro" },
  { value: "10", label: "Outubro" },
  { value: "11", label: "Novembro" },
  { value: "12", label: "Dezembro" },
];

const GENDER_OPTIONS: ReadonlyArray<{ value: GenderOption; label: string }> = [
  { value: "MALE", label: "Homem" },
  { value: "FEMALE", label: "Mulher" },
];

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function getPasswordChecks(password: string) {
  return {
    hasLetter: /[A-Za-z]/.test(password),
    hasNumberOrSpecial: /[\d\W_]/.test(password),
    hasMinLength: password.length >= 10,
  };
}

function buildBirthDate(day: string, month: string, year: string): string | null {
  const d = Number(day);
  const m = Number(month);
  const y = Number(year);

  if (!Number.isInteger(d) || !Number.isInteger(m) || !Number.isInteger(y)) {
    return null;
  }
  if (y < 1900 || y > new Date().getFullYear() - 13) {
    return null;
  }
  if (m < 1 || m > 12 || d < 1 || d > 31) {
    return null;
  }

  const paddedMonth = String(m).padStart(2, "0");
  const paddedDay = String(d).padStart(2, "0");
  const iso = `${y}-${paddedMonth}-${paddedDay}`;
  const parsed = new Date(`${iso}T00:00:00Z`);

  if (
    parsed.getUTCFullYear() !== y ||
    parsed.getUTCMonth() + 1 !== m ||
    parsed.getUTCDate() !== d
  ) {
    return null;
  }

  return iso;
}

export default function RegisterPage({
  onSubmitRegister,
  onNavigateLogin,
}: RegisterPageProps) {
  // 0 = E-mail | 1 = Palavra-passe | 2 = Perfil & Tipo | 3 = Termos
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [form, setForm] = useState<RegisterFormState>(INITIAL_STATE);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);


  const handleOAuthClick = async (provider: OAuthProvider) => {
  try {
    setSubmitting(true);
    setError(null);
    await onOAuthRegister?.(provider);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Não foi possível iniciar o registo social.";
    setError(message);
  } finally {
    setSubmitting(false);
  }
};

  const updateField = <K extends keyof RegisterFormState>(
    key: K,
    value: RegisterFormState[K]
  ) => {
    setError(null);
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const goBack = () => {
    setError(null);
    setStep((prev) => (prev > 0 ? ((prev - 1) as 0 | 1 | 2 | 3) : 0));
  };

  const handleEmailNext = (e: FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(form.email)) {
      setError("Este e-mail é inválido. Usa o formato exemplo@dominio.com.");
      return;
    }
    setError(null);
    setStep(1);
  };

  const handlePasswordNext = (e: FormEvent) => {
    e.preventDefault();
    const checks = getPasswordChecks(form.password);
    if (!checks.hasLetter || !checks.hasNumberOrSpecial || !checks.hasMinLength) {
      setError("Cumpre todos os requisitos da palavra-passe para continuar.");
      return;
    }
    setError(null);
    setStep(2);
  };

  

  const handleProfileNext = (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError("Indica o nome que vai aparecer no teu perfil.");
      return;
    }
    if (form.role === "ARTIST" && !form.stageName.trim()) {
      setError("Indica o nome artístico para registar uma conta de artista.");
      return;
    }
    if (!buildBirthDate(form.day, form.month, form.year)) {
      setError("Introduz uma data de nascimento válida (idade mínima de 13 anos).");
      return;
    }
    setError(null);
    setStep(3);
  };

  const handleFinalSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.acceptedTerms) {
      setError("Tens de aceitar os Termos e Condições para concluir o registo.");
      return;
    }

    const birthDate = buildBirthDate(form.day, form.month, form.year);
    if (!birthDate) {
      setError("Data de nascimento inválida. Volta ao passo anterior.");
      return;
    }

    const payload: RegisterPayload = {
      email: form.email.trim().toLowerCase(),
      password: form.password,
      name: form.name.trim(),
      role: form.role,
      birthDate,
      gender: form.gender,
      marketingOptIn: form.marketingOptIn,
      shareDataOptIn: form.shareDataOptIn,
      ...(form.role === "ARTIST"
        ? {
            artistProfile: {
              stageName: form.stageName.trim(),
              ...(form.bio.trim() ? { bio: form.bio.trim() } : {}),
            },
          }
        : {}),
    };

    try {
      setSubmitting(true);
      setError(null);
      if (onSubmitRegister) {
        await onSubmitRegister(payload);
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Não foi possível concluir o registo.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  function renderEmailStep() {
  return (
    <form onSubmit={handleEmailNext} className={styles.formStack} noValidate>
      <div className={styles.fieldGroup}>

        <label htmlFor="register-email" className={styles.label}>
          Endereço de e-mail
        </label>
        <input
          id="register-email"
          type="email"
          autoComplete="email"
          placeholder="nome@dominio.com"
          value={form.email}
          onChange={(e) => updateField("email", e.target.value)}
          className={`${styles.input} ${error ? styles.inputError : ""}`}
        />
        {error && <p className={styles.errorText}>{error}</p>}
      </div>

      <button type="submit" className={styles.primaryButton}>
        Seguinte
      </button>

      <div className={styles.divider}>ou</div>

      <div className={styles.oauthStack}>
        <button
          type="button"
          disabled={submitting}
          onClick={() => handleOAuthClick("google")}
          className={styles.oauthButton}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#EA4335"
              d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.6 2.8C6.1 7.2 8.8 5 12 5z"
            />
            <path
              fill="#4285F4"
              d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z"
            />
            <path
              fill="#FBBC05"
              d="M5.2 14.8c-.2-.7-.4-1.5-.4-2.3s.2-1.6.4-2.3L1.6 7.4C.6 9.4 0 11.6 0 14s.6 4.6 1.6 6.6l3.6-2.8z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.2 0-5.9-2.2-6.8-5.2l-3.6 2.8C3.5 20.4 7.4 24 12 24z"
            />
          </svg>
          <span>Regista-te com o Google</span>
        </button>

        <button
          type="button"
          disabled={submitting}
          onClick={() => handleOAuthClick("apple")}
          className={styles.oauthButton}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="currentColor"
              d="M16.7 12.7c0-2.1 1.7-3.1 1.8-3.2-1-1.4-2.5-1.6-3-1.7-1.3-.1-2.5.8-3.1.8-.7 0-1.7-.8-2.8-.7-1.4 0-2.7.8-3.4 2.1-1.5 2.6-.4 6.4 1 8.5.7 1 1.5 2.1 2.6 2.1 1 0 1.4-.7 2.7-.7 1.2 0 1.6.7 2.7.7 1.1 0 1.8-1 2.5-2 .8-1.2 1.1-2.3 1.2-2.4-.1 0-2.2-.8-2.2-3.5zM14.5 6.3c.6-.7 1-1.7.9-2.7-.9 0-1.9.6-2.5 1.3-.5.6-1 1.6-.9 2.6 1 .1 1.9-.5 2.5-1.2z"
            />
          </svg>
          <span>Regista-te com a Apple</span>
        </button>
      </div>

      <p className={styles.footerNote}>
        Já tens uma conta?
        <button
          type="button"
          onClick={onNavigateLogin}
          className={styles.linkButton}
        >
          Iniciar sessão
        </button>
      </p>
    </form>
  );
}


  function renderPasswordStep() {
    const checks = getPasswordChecks(form.password);

    return (
      <form onSubmit={handlePasswordNext} className={styles.formStack} noValidate>
        <div className={styles.fieldGroup}>
          <label htmlFor="register-password" className={styles.label}>
            Palavra-passe
          </label>
          <div className={styles.passwordWrapper}>
            <input
              id="register-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={form.password}
              onChange={(e) => updateField("password", e.target.value)}
              className={`${styles.input} ${error ? styles.inputError : ""}`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className={styles.toggleVisibility}
            >
              {showPassword ? "Ocultar" : "Mostrar"}
            </button>
          </div>
        </div>

        <ul className={styles.ruleList}>
          <li className={checks.hasLetter ? styles.ruleOk : styles.rulePending}>
            {checks.hasLetter ? "✓" : "○"} 1 letra
          </li>
          <li
            className={
              checks.hasNumberOrSpecial ? styles.ruleOk : styles.rulePending
            }
          >
            {checks.hasNumberOrSpecial ? "✓" : "○"} 1 número ou carácter especial
          </li>
          <li className={checks.hasMinLength ? styles.ruleOk : styles.rulePending}>
            {checks.hasMinLength ? "✓" : "○"} 10 caracteres
          </li>
        </ul>

        {error && <p className={styles.errorText}>{error}</p>}

        <button type="submit" className={styles.primaryButton}>
          Seguinte
        </button>
      </form>
    );
  }

  function renderProfileStep() {
    return (
      <form onSubmit={handleProfileNext} className={styles.formStack} noValidate>
        <div className={styles.fieldGroup}>
          <span className={styles.label}>Tipo de conta</span>
          <div className={styles.roleGrid}>
            <button
              type="button"
              onClick={() => updateField("role", "LISTENER")}
              className={`${styles.roleCard} ${
                form.role === "LISTENER" ? styles.roleCardActive : ""
              }`}
            >
              <span className={styles.roleTitle}>Ouvinte (Listener)</span>
              <span className={styles.roleDesc}>Explorar lançamentos e ouvir</span>
            </button>

            <button
              type="button"
              onClick={() => updateField("role", "ARTIST")}
              className={`${styles.roleCard} ${
                form.role === "ARTIST" ? styles.roleCardActive : ""
              }`}
            >
              <span className={styles.roleTitle}>Artista (Artist)</span>
              <span className={styles.roleDesc}>Submeter demos e gerir perfil</span>
            </button>
          </div>
        </div>

        <div className={styles.fieldGroup}>
          <label htmlFor="register-name" className={styles.label}>
            Nome
          </label>
          <span className={styles.hint}>
            Este é o nome que vai aparecer no teu perfil
          </span>
          <input
            id="register-name"
            type="text"
            value={form.name}
            onChange={(e) => updateField("name", e.target.value)}
            className={styles.input}
          />
        </div>

        {form.role === "ARTIST" && (
          <>
            <div className={styles.fieldGroup}>
              <label htmlFor="register-stage-name" className={styles.label}>
                Nome artístico
              </label>
              <input
                id="register-stage-name"
                type="text"
                placeholder="Ex.: Nosde Artist"
                value={form.stageName}
                onChange={(e) => updateField("stageName", e.target.value)}
                className={styles.input}
              />
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="register-bio" className={styles.label}>
                Bio curta (opcional)
              </label>
              <textarea
                id="register-bio"
                rows={3}
                value={form.bio}
                onChange={(e) => updateField("bio", e.target.value)}
                className={styles.textarea}
              />
            </div>
          </>
        )}

        <div className={styles.fieldGroup}>
          <span className={styles.label}>Data de nascimento</span>
          <div className={styles.dateRow}>
            <input
              type="text"
              inputMode="numeric"
              maxLength={2}
              placeholder="dd"
              value={form.day}
              onChange={(e) =>
                updateField("day", e.target.value.replace(/\D/g, ""))
              }
              className={styles.input}
            />
            <select
              value={form.month}
              onChange={(e) => updateField("month", e.target.value)}
              className={styles.select}
            >
              <option value="">Mês</option>
              {MONTHS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
            <input
              type="text"
              inputMode="numeric"
              maxLength={4}
              placeholder="aaaa"
              value={form.year}
              onChange={(e) =>
                updateField("year", e.target.value.replace(/\D/g, ""))
              }
              className={styles.input}
            />
          </div>
        </div>

        <div className={styles.fieldGroup}>
          <span className={styles.label}>Género</span>
          <div className={styles.genderGrid}>
            {GENDER_OPTIONS.map((option) => (
              <label key={option.value} className={styles.radioLabel}>
                <input
                  type="radio"
                  name="gender"
                  checked={form.gender === option.value}
                  onChange={() => updateField("gender", option.value)}
                />
                {option.label}
              </label>
            ))}
          </div>
        </div>

        {error && <p className={styles.errorText}>{error}</p>}

        <button type="submit" className={styles.primaryButton}>
          Seguinte
        </button>
      </form>
    );
  }

  function renderTermsStep() {
    return (
      <form onSubmit={handleFinalSubmit} className={styles.formStack} noValidate>
        <label className={styles.consentBox}>
          <input
            type="checkbox"
            checked={form.marketingOptIn}
            onChange={(e) => updateField("marketingOptIn", e.target.checked)}
          />
          <span>
            Quero receber novidades, lançamentos e e-mails da Nosde Record.
          </span>
        </label>

        <label className={styles.consentBox}>
          <input
            type="checkbox"
            checked={form.shareDataOptIn}
            onChange={(e) => updateField("shareDataOptIn", e.target.checked)}
          />
          <span>
            Partilhar dados de registo com parceiros da plataforma para
            recomendações.
          </span>
        </label>

        <label className={styles.consentBox}>
          <input
            type="checkbox"
            checked={form.acceptedTerms}
            onChange={(e) => updateField("acceptedTerms", e.target.checked)}
          />
          <span>
            Concordo com os Termos e Condições de Utilização e Política de
            Privacidade da Nosde Record.
          </span>

        </label>
      
        <div>
            <a href="www.termoscondicoeseprivacidadenosde.co.ao">Ver Termos e Condições</a>
        </div>
        

        {error && <div className={styles.apiBanner}>{error}</div>}

        <button
          type="submit"
          disabled={submitting}
          className={styles.primaryButton}
        >
          {submitting ? "A registar..." : "Registar"}
        </button>
      </form>
    );
  }

  const progressWidth = step === 0 ? 0 : (step / 3) * 100;

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>

       
        <div className={styles.logo}>
          <span className={styles.logoIcon}>
            <img src={nosdelogo} alt="logo_nosde" width={90} height={90} className={styles.mediaImg} />
          </span>
        </div>
          {step === 0 && (
            <h1 className={styles.title}>Regista-te para começares a ouvir</h1>
          )}
        </header>

        {step > 0 && (
          <>
            <div className={styles.progressTrack}>
              <div
                className={styles.progressFill}
                style={{ width: `${progressWidth}%` }}
              />
            </div>

            <div className={styles.stepNav}>
              <button
                type="button"
                onClick={goBack}
                aria-label="Voltar ao passo anterior"
                className={styles.backButton}
              >
                ‹
              </button>
              <div>
                <p className={styles.stepLabel}>Passo {step} de 3</p>
                <h1 className={styles.stepHeading}>
                  {step === 1 && "Cria uma palavra-passe"}
                  {step === 2 && "Fala-nos sobre ti"}
                  {step === 3 && "Termos e Condições"}
                </h1>
              </div>
            </div>
          </>
        )}

        {step === 0 && renderEmailStep()}
        {step === 1 && renderPasswordStep()}
        {step === 2 && renderProfileStep()}
        {step === 3 && renderTermsStep()}
      </div>
    </main>
  );
}

function onOAuthRegister(provider: string) {
    throw new Error("Function not implemented.");
}
