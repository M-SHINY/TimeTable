// src/components/Dashboard.tsx
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, Users, BookOpen, Brain, Clock, CheckCircle } from "lucide-react";
import heroImage from "@/assets/hero-timetable.jpg";
import ScheduleGenerator from "./ScheduleGenerator";
import TimetableViewer from "./TimetableViewer";

interface DashboardProps {
  onTabChange: (tab: string) => void;
}

const Dashboard = ({ onTabChange }: DashboardProps) => {
  const [timetable, setTimetable] = useState<any[]>([]); // shared timetable state

  const stats = [
    { icon: Users, label: "Students", value: "200+", color: "text-primary" },
    { icon: BookOpen, label: "Courses", value: "40", color: "text-secondary" },
    { icon: Calendar, label: "Time Slots", value: "45", color: "text-academic-amber" },
    { icon: Brain, label: "Algorithms", value: "3", color: "text-academic-green" },
  ];

  const features = [
    {
      icon: Brain,
      title: "Advanced Algorithms",
      description: "Uses SAT Solver, Genetic Algorithm, and Tabu Search for optimal scheduling",
      action: () => onTabChange("generate"),
    },
    {
      icon: Users,
      title: "Batch Management",
      description: "Automatic student batching and conflict resolution",
      action: () => onTabChange("data"),
    },
    {
      icon: CheckCircle,
      title: "Smart Validation",
      description: "Validates student choices and course requirements automatically",
      action: () => onTabChange("view"),
    },
  ];

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-2xl">
        <div
          className="h-96 bg-cover bg-center relative"
          style={{ backgroundImage: `url(${heroImage})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-primary/80 to-secondary/80" />
          <div className="relative h-full flex items-center justify-center text-center px-4">
            <div className="max-w-2xl animate-slide-up">
              <h1 className="text-4xl md:text-6xl font-bold text-primary-foreground mb-4">
                Smart TimeTable Generator
              </h1>
              <p className="text-xl text-primary-foreground/90 mb-8">
                Powered by advanced AI algorithms to create optimal academic schedules
              </p>
              <Button
                variant="secondary"
                size="lg"
                onClick={() => onTabChange("generate")}
                className="animate-float"
              >
                <Calendar className="w-5 h-5 mr-2" />
                Generate Schedule
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index} className="text-center shadow-card hover:shadow-elegant transition-all duration-300">
              <CardContent className="pt-6">
                <Icon className={`w-8 h-8 mx-auto mb-2 ${stat.color}`} />
                <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Features Grid */}
      <div className="grid md:grid-cols-3 gap-6">
        {features.map((feature, index) => {
          const Icon = feature.icon;
          return (
            <Card
              key={index}
              className="cursor-pointer hover:shadow-elegant transition-all duration-300 hover:scale-105"
              onClick={feature.action}
            >
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-gradient-primary rounded-lg">
                    <Icon className="w-6 h-6 text-primary-foreground" />
                  </div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base">
                  {feature.description}
                </CardDescription>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Algorithm Info */}
      <Card className="bg-gradient-card border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Clock className="w-6 h-6 text-primary" />
            <span>Multi-Phase Optimization Process</span>
          </CardTitle>
          <CardDescription>
            Our system uses a sophisticated 3-phase approach for optimal timetable generation
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-background/50 rounded-lg">
              <div className="text-2xl font-bold text-primary mb-2">Phase 1</div>
              <div className="font-semibold mb-1">SAT Solver</div>
              <div className="text-sm text-muted-foreground">Core course scheduling with constraint satisfaction</div>
            </div>
            <div className="text-center p-4 bg-background/50 rounded-lg">
              <div className="text-2xl font-bold text-secondary mb-2">Phase 2</div>
              <div className="font-semibold mb-1">Genetic Algorithm</div>
              <div className="text-sm text-muted-foreground">Elective optimization through evolutionary computation</div>
            </div>
            <div className="text-center p-4 bg-background/50 rounded-lg">
              <div className="text-2xl font-bold text-academic-amber mb-2">Phase 3</div>
              <div className="font-semibold mb-1">Tabu Search</div>
              <div className="text-sm text-muted-foreground">Final refinement and conflict resolution</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Generator (shows algorithm overview + controls) */}
      <ScheduleGenerator onTabChange={onTabChange} setTimetable={setTimetable} />

      {/* Viewer (shows the timetable generated) */}
      <TimetableViewer timetable={timetable} />
    </div>
  );
};

export default Dashboard;
