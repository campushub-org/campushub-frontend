import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Session, User } from "@supabase/supabase-js";
import { Navbar } from "@/components/Navbar";
import { DashboardCard } from "@/components/DashboardCard";
import { BookOpen, Calendar, ClipboardList, Users, TrendingUp, Clock } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import dashboardBg from "@/assets/dashboard-bg.jpg";

const Index = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState<string>("");

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        if (session?.user) {
          setUserRole(session.user.user_metadata?.role || "student");
        }
      }
    );

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        setUserRole(session.user.user_metadata?.role || "student");
      }
      setLoading(false);
      
      if (!session) {
        navigate("/auth");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container py-8 space-y-8">
          <Skeleton className="h-12 w-64" />
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const getDashboardContent = () => {
    switch (userRole) {
      case "teacher":
        return {
          title: "Tableau de bord Enseignant",
          cards: [
            { title: "Mes cours", value: "8", icon: BookOpen, description: "Cours assignés" },
            { title: "Supports en attente", value: "3", icon: Clock, description: "À valider" },
            { title: "Prochains examens", value: "2", icon: ClipboardList, description: "Cette semaine" },
            { title: "Heures enseignées", value: "24h", icon: TrendingUp, description: "Ce mois-ci" },
          ],
        };
      case "dean":
      case "admin":
        return {
          title: "Tableau de bord Administrateur",
          cards: [
            { title: "Supports à valider", value: "12", icon: BookOpen, description: "En attente", trend: { value: 20, positive: false } },
            { title: "Cours planifiés", value: "156", icon: Calendar, description: "Ce semestre" },
            { title: "Examens à venir", value: "8", icon: ClipboardList, description: "Cette semaine" },
            { title: "Enseignants actifs", value: "42", icon: Users, description: "Total" },
          ],
        };
      default: // student
        return {
          title: "Tableau de bord Étudiant",
          cards: [
            { title: "Mes cours", value: "12", icon: BookOpen, description: "Ce semestre" },
            { title: "Supports disponibles", value: "48", icon: BookOpen, description: "À télécharger" },
            { title: "Prochains examens", value: "3", icon: ClipboardList, description: "Cette semaine" },
            { title: "Heures de cours", value: "18h", icon: Calendar, description: "Cette semaine" },
          ],
        };
    }
  };

  const dashboardContent = getDashboardContent();

  return (
    <div className="min-h-screen bg-background">
      <Navbar user={user} userRole={userRole} />
      <div 
        className="relative min-h-[calc(100vh-4rem)] bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${dashboardBg})` }}
      >
        <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" />
        <main className="container relative py-8 space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{dashboardContent.title}</h1>
          <p className="text-muted-foreground mt-2">
            Bienvenue {user.email}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {dashboardContent.cards.map((card, index) => (
            <DashboardCard
              key={index}
              title={card.title}
              value={card.value}
              description={card.description}
              icon={card.icon}
              trend={card.trend}
            />
          ))}
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <div className="col-span-full bg-card rounded-lg border p-6">
            <h2 className="text-xl font-semibold mb-4">Activité récente</h2>
            <div className="space-y-4">
              {userRole === "student" && (
                <>
                  <div className="flex items-center gap-4 p-3 rounded-lg bg-muted/50">
                    <BookOpen className="h-5 w-5 text-primary" />
                    <div className="flex-1">
                      <p className="font-medium">Nouveau support disponible</p>
                      <p className="text-sm text-muted-foreground">Mathématiques - Chapitre 5</p>
                    </div>
                    <span className="text-xs text-muted-foreground">Il y a 2h</span>
                  </div>
                  <div className="flex items-center gap-4 p-3 rounded-lg bg-muted/50">
                    <ClipboardList className="h-5 w-5 text-accent" />
                    <div className="flex-1">
                      <p className="font-medium">Rappel d'examen</p>
                      <p className="text-sm text-muted-foreground">Physique - Vendredi 10h00</p>
                    </div>
                    <span className="text-xs text-muted-foreground">Il y a 5h</span>
                  </div>
                </>
              )}
              {(userRole === "teacher" || userRole === "dean" || userRole === "admin") && (
                <>
                  <div className="flex items-center gap-4 p-3 rounded-lg bg-muted/50">
                    <BookOpen className="h-5 w-5 text-success" />
                    <div className="flex-1">
                      <p className="font-medium">Support validé</p>
                      <p className="text-sm text-muted-foreground">Algorithmique - TD 3</p>
                    </div>
                    <span className="text-xs text-muted-foreground">Il y a 1h</span>
                  </div>
                  <div className="flex items-center gap-4 p-3 rounded-lg bg-muted/50">
                    <Calendar className="h-5 w-5 text-primary" />
                    <div className="flex-1">
                      <p className="font-medium">Cours planifié</p>
                      <p className="text-sm text-muted-foreground">Bases de données - Salle A203</p>
                    </div>
                    <span className="text-xs text-muted-foreground">Il y a 3h</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </main>
      </div>
    </div>
  );
};

export default Index;
