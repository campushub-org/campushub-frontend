import { Navbar } from "@/components/Navbar";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { User } from "@supabase/supabase-js";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Mail, User as UserIcon, LogOut, HelpCircle, Shield } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import profileBg from "@/assets/profile-bg.jpg";

const Profile = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [user, setUser] = useState<User | null>(null);
  const [userRole, setUserRole] = useState<string>("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        navigate("/auth");
      } else {
        setUser(session.user);
        setUserRole(session.user.user_metadata?.role || "student");
      }
    });
  }, [navigate]);

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast({
        title: "Erreur",
        description: "Impossible de se déconnecter",
        variant: "destructive",
      });
    } else {
      navigate("/auth");
    }
  };

  const getInitials = () => {
    if (user?.email) {
      return user.email.substring(0, 2).toUpperCase();
    }
    return "U";
  };

  const getRoleLabel = (role: string) => {
    const labels: Record<string, string> = {
      student: "Étudiant",
      teacher: "Enseignant",
      dean: "Doyen",
      admin: "Administrateur",
      secretary: "Secrétaire"
    };
    return labels[role] || role;
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <Navbar user={user} userRole={userRole} />
      <div 
        className="relative min-h-[calc(100vh-4rem)] bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${profileBg})` }}
      >
        <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" />
        
        <main className="container relative py-8 max-w-4xl">
          <div className="space-y-6">
            {/* Profile Card */}
            <Card className="p-8 border-2 shadow-lg">
              <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
                <Avatar className="h-24 w-24">
                  <AvatarFallback className="bg-primary text-primary-foreground text-3xl">
                    {getInitials()}
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1 text-center md:text-left space-y-4">
                  <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                      Mon Profil
                    </h1>
                    <p className="text-muted-foreground mt-1">
                      Gérez vos informations et paramètres
                    </p>
                  </div>

                  <Separator />

                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <Mail className="h-5 w-5 text-primary" />
                      <div>
                        <p className="text-sm text-muted-foreground">Email</p>
                        <p className="font-medium">{user.email}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Shield className="h-5 w-5 text-primary" />
                      <div>
                        <p className="text-sm text-muted-foreground">Rôle</p>
                        <p className="font-medium capitalize">{getRoleLabel(userRole)}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <UserIcon className="h-5 w-5 text-primary" />
                      <div>
                        <p className="text-sm text-muted-foreground">ID Utilisateur</p>
                        <p className="font-mono text-xs">{user.id.substring(0, 16)}...</p>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <Button 
                    onClick={handleLogout} 
                    variant="destructive" 
                    className="w-full md:w-auto gap-2"
                  >
                    <LogOut className="h-4 w-4" />
                    Déconnexion
                  </Button>
                </div>
              </div>
            </Card>

            {/* Support Section */}
            <Card className="p-8 border-2 shadow-lg">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-full bg-primary/10">
                  <HelpCircle className="h-6 w-6 text-primary" />
                </div>
                <div className="flex-1 space-y-3">
                  <div>
                    <h2 className="text-2xl font-bold">Support & Aide</h2>
                    <p className="text-muted-foreground mt-1">
                      Besoin d'assistance ? Nous sommes là pour vous aider.
                    </p>
                  </div>

                  <div className="space-y-4 pt-4">
                    <div className="p-4 rounded-lg bg-muted/50">
                      <h3 className="font-semibold mb-2">📚 Documentation</h3>
                      <p className="text-sm text-muted-foreground">
                        Consultez notre documentation complète pour apprendre à utiliser toutes les fonctionnalités de CampusHub.
                      </p>
                    </div>

                    <div className="p-4 rounded-lg bg-muted/50">
                      <h3 className="font-semibold mb-2">💬 Contact</h3>
                      <p className="text-sm text-muted-foreground">
                        Contactez notre équipe de support à l'adresse : <span className="font-medium text-primary">support@campushub.fr</span>
                      </p>
                    </div>

                    <div className="p-4 rounded-lg bg-muted/50">
                      <h3 className="font-semibold mb-2">🎓 Guide d'utilisation</h3>
                      <p className="text-sm text-muted-foreground">
                        Découvrez les guides spécifiques à votre rôle ({getRoleLabel(userRole)}) pour optimiser votre utilisation de la plateforme.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Profile;
