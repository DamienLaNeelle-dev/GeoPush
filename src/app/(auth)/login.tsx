import { useState } from "react";

import { Alert, Pressable, StyleSheet, Text } from "react-native";

import { useRouter } from "expo-router";

import { AuthScreen } from "@/presentation/components/ui/auth-screen";
import { Button } from "@/presentation/components/ui/button";
import { TextField } from "@/presentation/components/ui/text-field";
import { authErrorMessage } from "@/presentation/auth-messages";
import { colors } from "@/presentation/constants/ui";
import { useAuthActions } from "@/presentation/hooks/use-auth-actions";

export default function LoginScreen() {
  const router = useRouter();
  const { signIn } = useAuthActions();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert("Erreur", "Veuillez remplir tous les champs.");
      return;
    }

    try {
      setLoading(true);

      await signIn(email, password);

      router.replace("/");
    } catch (error) {
      Alert.alert(
        "Connexion impossible",
        authErrorMessage(error, "Une erreur est survenue."),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthScreen
      title="Bon retour !"
      subtitle="Connectez-vous pour retrouver vos rappels."
      footer={
        <Pressable onPress={() => router.replace("/register")} hitSlop={8}>
          <Text style={styles.footerText}>
            Pas encore de compte ?{" "}
            <Text style={styles.footerLink}>Créer un compte</Text>
          </Text>
        </Pressable>
      }
    >
      <TextField
        label="Adresse email"
        icon="mail"
        placeholder="exemple@email.com"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="next"
      />

      <TextField
        label="Mot de passe"
        icon="lock"
        placeholder="Votre mot de passe"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={handleLogin}
      />

      <Button
        title="Se connecter"
        onPress={handleLogin}
        loading={loading}
        style={{ marginTop: 8 }}
      />
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  footerText: { fontSize: 15, color: colors.textMuted },
  footerLink: { color: colors.primary, fontWeight: "700" },
});
