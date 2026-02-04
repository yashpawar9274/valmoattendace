import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { useToast } from "@/hooks/use-toast";
import { Truck, Globe, Mail, Phone, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [authMethod, setAuthMethod] = useState<"email" | "phone">("email");
  
  // Email auth state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  
  // Phone auth state
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [phoneFullName, setPhoneFullName] = useState("");
  const [isPhoneSignup, setIsPhoneSignup] = useState(false);
  
  const [isLoading, setIsLoading] = useState(false);
  const [pendingApproval, setPendingApproval] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const { signIn, signUp, user } = useAuth();
  const { t, language, setLanguage } = useLanguage();
  const { toast } = useToast();
  const navigate = useNavigate();

  // Countdown timer for resend OTP
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  // Check approval status when user logs in
  useEffect(() => {
    const checkApproval = async () => {
      if (user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("is_approved")
          .eq("id", user.id)
          .single();
        
        if (profile && !profile.is_approved) {
          setPendingApproval(true);
          await supabase.auth.signOut();
        } else if (profile?.is_approved) {
          navigate("/dashboard");
        }
      }
    };
    checkApproval();
  }, [user, navigate]);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setPendingApproval(false);

    try {
      if (isLogin) {
        const { error } = await signIn(email, password);
        if (error) {
          toast({
            title: "Error",
            description: error.message,
            variant: "destructive",
          });
        }
        // Navigation handled by useEffect after checking approval
      } else {
        const { error } = await signUp(email, password, fullName);
        if (error) {
          toast({
            title: "Error",
            description: error.message,
            variant: "destructive",
          });
        } else {
          toast({
            title: "Registration Successful",
            description: "Please check your email to verify your account. Admin approval is required before you can login.",
          });
          setIsLogin(true);
        }
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An unexpected error occurred.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendOtp = async () => {
    if (!phone) {
      toast({ title: "Error", description: "Please enter phone number", variant: "destructive" });
      return;
    }
    
    // For signup, require name
    if (isPhoneSignup && !phoneFullName) {
      toast({ title: "Error", description: "Please enter your full name", variant: "destructive" });
      return;
    }
    
    setIsLoading(true);
    try {
      const formattedPhone = phone.startsWith("+") ? phone : `+91${phone}`;
      
      const { error } = await supabase.auth.signInWithOtp({
        phone: formattedPhone,
        options: {
          data: isPhoneSignup ? { full_name: phoneFullName } : undefined,
        },
      });
      
      if (error) {
        toast({ title: "Error", description: error.message, variant: "destructive" });
      } else {
        setOtpSent(true);
        setCountdown(60);
        toast({ 
          title: "OTP Sent! 📱", 
          description: `OTP sent to ${formattedPhone}. Please check your phone.` 
        });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to send OTP", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp || otp.length !== 6) {
      toast({ title: "Error", description: "Please enter 6-digit OTP", variant: "destructive" });
      return;
    }
    
    setIsLoading(true);
    try {
      const formattedPhone = phone.startsWith("+") ? phone : `+91${phone}`;
      const { data, error } = await supabase.auth.verifyOtp({
        phone: formattedPhone,
        token: otp,
        type: "sms",
      });
      
      if (error) {
        toast({ title: "Error", description: error.message, variant: "destructive" });
      } else if (data.user) {
        // Check if user is approved
        const { data: profile } = await supabase
          .from("profiles")
          .select("is_approved")
          .eq("id", data.user.id)
          .single();
        
        if (profile && !profile.is_approved) {
          setPendingApproval(true);
          await supabase.auth.signOut();
        } else {
          navigate("/dashboard");
        }
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to verify OTP", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setOtp("");
    await handleSendOtp();
  };

  const resetPhoneAuth = () => {
    setOtpSent(false);
    setOtp("");
    setCountdown(0);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-primary/10 via-background to-accent/10 p-4">
      {/* Language Toggle */}
      <div className="absolute top-4 right-4">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setLanguage(language === "en" ? "hi" : "en")}
          className="gap-2"
        >
          <Globe className="h-4 w-4" />
          {language === "en" ? "हिंदी" : "English"}
        </Button>
      </div>

      {/* Logo & Title */}
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-primary rounded-xl">
          <Truck className="h-8 w-8 text-primary-foreground" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">DOT Transport</h1>
          <p className="text-sm text-muted-foreground">Valmo Attendance System</p>
        </div>
      </div>

      {/* Pending Approval Alert */}
      {pendingApproval && (
        <Alert className="max-w-md mb-4 border-warning bg-warning/10">
          <AlertCircle className="h-4 w-4 text-warning" />
          <AlertDescription className="text-warning-foreground">
            <strong>Account Pending Approval</strong>
            <br />
            Your account is awaiting admin approval. Please contact your administrator.
          </AlertDescription>
        </Alert>
      )}

      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">
            {isLogin ? t("login") : t("signup")}
          </CardTitle>
          <CardDescription>
            {isLogin
              ? "Enter your credentials to access your account"
              : "Create a new account (requires admin approval)"}
          </CardDescription>
        </CardHeader>

        <Tabs value={authMethod} onValueChange={(v) => setAuthMethod(v as "email" | "phone")} className="px-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="email" className="gap-2">
              <Mail className="h-4 w-4" />
              Email
            </TabsTrigger>
            <TabsTrigger value="phone" className="gap-2">
              <Phone className="h-4 w-4" />
              Phone
            </TabsTrigger>
          </TabsList>

          <TabsContent value="email">
            <form onSubmit={handleEmailSubmit}>
              <CardContent className="space-y-4 px-0 pt-4">
                {!isLogin && (
                  <div className="space-y-2">
                    <Label htmlFor="fullName">{t("fullName")}</Label>
                    <Input
                      id="fullName"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="John Doe"
                      required={!isLogin}
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="email">{t("email")}</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">{t("password")}</Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    minLength={6}
                  />
                </div>
              </CardContent>

              <CardFooter className="flex flex-col gap-4 px-0">
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  {isLogin ? t("login") : t("signup")}
                </Button>

                <p className="text-sm text-muted-foreground text-center">
                  {isLogin ? t("noAccount") : t("hasAccount")}{" "}
                  <button
                    type="button"
                    onClick={() => setIsLogin(!isLogin)}
                    className="text-primary hover:underline font-medium"
                  >
                    {isLogin ? t("signup") : t("login")}
                  </button>
                </p>
              </CardFooter>
            </form>
          </TabsContent>

          <TabsContent value="phone">
            <CardContent className="space-y-4 px-0 pt-4">
              {!otpSent ? (
                <>
                  {/* Phone Signup/Login Toggle */}
                  <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                    <Button
                      type="button"
                      variant={!isPhoneSignup ? "default" : "ghost"}
                      size="sm"
                      onClick={() => setIsPhoneSignup(false)}
                      className="flex-1"
                    >
                      Login
                    </Button>
                    <Button
                      type="button"
                      variant={isPhoneSignup ? "default" : "ghost"}
                      size="sm"
                      onClick={() => setIsPhoneSignup(true)}
                      className="flex-1"
                    >
                      Sign Up
                    </Button>
                  </div>

                  {isPhoneSignup && (
                    <div className="space-y-2">
                      <Label htmlFor="phoneFullName">{t("fullName")}</Label>
                      <Input
                        id="phoneFullName"
                        type="text"
                        value={phoneFullName}
                        onChange={(e) => setPhoneFullName(e.target.value)}
                        placeholder="Enter your full name"
                        required
                      />
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <div className="flex gap-2">
                      <Input
                        id="phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                        placeholder="98765 43210"
                        className="flex-1"
                        maxLength={10}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Enter 10-digit number (India +91)
                    </p>
                  </div>

                  <Button
                    type="button"
                    onClick={handleSendOtp}
                    disabled={isLoading || phone.length < 10}
                    className="w-full"
                  >
                    {isLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <Phone className="h-4 w-4 mr-2" />
                    )}
                    Send OTP
                  </Button>
                </>
              ) : (
                <>
                  <Alert className="border-success bg-success/10">
                    <CheckCircle2 className="h-4 w-4 text-success" />
                    <AlertDescription>
                      OTP sent to +91{phone}
                    </AlertDescription>
                  </Alert>

                  <div className="space-y-2">
                    <Label>Enter 6-digit OTP</Label>
                    <div className="flex justify-center">
                      <InputOTP
                        maxLength={6}
                        value={otp}
                        onChange={setOtp}
                      >
                        <InputOTPGroup>
                          <InputOTPSlot index={0} />
                          <InputOTPSlot index={1} />
                          <InputOTPSlot index={2} />
                          <InputOTPSlot index={3} />
                          <InputOTPSlot index={4} />
                          <InputOTPSlot index={5} />
                        </InputOTPGroup>
                      </InputOTP>
                    </div>
                  </div>

                  <Button
                    type="button"
                    onClick={handleVerifyOtp}
                    disabled={isLoading || otp.length !== 6}
                    className="w-full"
                  >
                    {isLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                    )}
                    Verify OTP
                  </Button>

                  <div className="flex items-center justify-between text-sm">
                    <button
                      type="button"
                      onClick={resetPhoneAuth}
                      className="text-primary hover:underline"
                    >
                      Change number
                    </button>
                    <button
                      type="button"
                      onClick={handleResendOtp}
                      disabled={countdown > 0 || isLoading}
                      className={`${countdown > 0 ? "text-muted-foreground" : "text-primary hover:underline"}`}
                    >
                      {countdown > 0 ? `Resend in ${countdown}s` : "Resend OTP"}
                    </button>
                  </div>
                </>
              )}
            </CardContent>
          </TabsContent>
        </Tabs>
      </Card>

      <p className="mt-8 text-sm text-muted-foreground">
        © 2024 DOT Transport. All rights reserved.
      </p>
    </div>
  );
}
