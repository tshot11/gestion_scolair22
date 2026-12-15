import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { ArrowLeft, School, AlertCircle, ShieldCheck } from "lucide-react";
import { Button, Card, Input, PasswordField, ThemeToggle } from "../ui";

export function LoginView() {
  const { login, setCurrentView, data } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    try {
      const res = await login(email, password);
      if (res && !res.success) {
        setError(res.error || "Identifiants ou mot de passe incorrects.");
      }
    } catch {
      setError("Une erreur est survenue lors de la connexion.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F7F9] text-[#111827] flex flex-col justify-center items-center px-4 py-8">
      <div className="w-full max-w-[440px] space-y-5">
        <div className="flex items-center justify-between">
          <Button
            variant="secondary"
            size="sm"
            icon={ArrowLeft}
            onClick={() => setCurrentView("landing")}
          >
            Retour à l&apos;accueil
          </Button>
          <div className="flex items-center gap-2.5">
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[12px] font-medium text-[#6B7280]">
              <ShieldCheck className="w-4 h-4 text-[#059669]" aria-hidden="true" />
              Connexion sécurisée
            </span>
            <ThemeToggle showLabel />
          </div>
        </div>

        <Card className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col items-center text-center space-y-2">
            {data?.ecoleConfig?.logo ? (
              <img
                src={data.ecoleConfig.logo}
                alt="Logo établissement"
                className="w-14 h-14 object-contain rounded-[8px] border border-[#E5E7EB] p-1 bg-white"
              />
            ) : (
              <div className="w-12 h-12 rounded-[8px] bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] flex items-center justify-center">
                <School className="w-6 h-6" aria-hidden="true" />
              </div>
            )}
            <h1 className="text-[24px] font-semibold text-[#111827] leading-[1.2]">
              Connexion au portail
            </h1>
            <p className="text-[14px] text-[#6B7280]">
              {data?.ecoleConfig?.nom || "Gestion Scolaire RDC"}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-[6px] bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-[13px] flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#DC2626]" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={submit} className="space-y-4">
            <Input
              label="Email ou matricule scolaire"
              type="text"
              required
              autoFocus
              autoComplete="username"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError("");
              }}
              placeholder="Ex. 2025-0001 ou nom@ecole.cd"
              helperText="Les élèves peuvent utiliser leur numéro matricule ou leur adresse email."
            />

            <PasswordField
              label="Mot de passe"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
              }}
              placeholder="Saisissez votre mot de passe"
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isLoading}
              className="w-full mt-2"
            >
              {isLoading ? "Vérification en cours..." : "Se connecter"}
            </Button>
          </form>

          <div className="pt-4 border-t border-[#E5E7EB] text-center text-[12px] text-[#6B7280]">
            Portail conforme aux normes du Ministère de l&apos;EPST
          </div>
        </Card>
      </div>
    </div>
  );
}
