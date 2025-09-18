// src/components/ScheduleGenerator.tsx
import { useState } from "react";
import axios from "axios";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Clock, Brain, Zap, Play, Settings } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

//import axios from "axios";

const API = import.meta.env.VITE_API_URL;




interface ScheduleGeneratorProps {
  onTabChange: (tab: string) => void;
  setTimetable: (data: any[]) => void;
}

const algorithms = [
  {
    name: "SAT Solver",
    phase: 1,
    description: "Constraint satisfaction for core courses",
    icon: Brain,
    color: "text-primary",
    bgColor: "bg-primary/10",
  },
  {
    name: "Genetic Algorithm",
    phase: 2,
    description: "Evolutionary optimization for electives",
    icon: Zap,
    color: "text-secondary",
    bgColor: "bg-secondary/10",
  },
  {
    name: "Tabu Search",
    phase: 3,
    description: "Fine-tuning and conflict resolution",
    icon: Settings,
    color: "text-academic-amber",
    bgColor: "bg-academic-amber/10",
  },
];

const generationSteps = [
  "Initializing data validation...",
  "Creating student batches...",
  "SAT Solver: Core courses...",
  "Genetic Algorithm: Electives...",
  "Tabu Search: Optimization...",
  "Finalizing schedule...",
];

const ScheduleGenerator = ({ onTabChange, setTimetable }: ScheduleGeneratorProps) => {
  const { toast } = useToast();
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentPhase, setCurrentPhase] = useState(0);
  const [progress, setProgress] = useState(0);
  const [files, setFiles] = useState<File[]>([]);

  const handleGenerate = async () => {
    setIsGenerating(true);
    setCurrentPhase(0);
    setProgress(0);

    // start backend call early (in parallel with UI progress)
    const backendPromise = axios.get("http://127.0.0.1:8000/timetable");

    try {
      // UI simulated progress (keeps the algorithm-overview UX)
      for (let i = 0; i < generationSteps.length; i++) {
        setCurrentPhase(i);
        setProgress(((i + 1) / generationSteps.length) * 100);

        toast({
          title: "Generation Progress",
          description: generationSteps[i],
        });

        // short delay so user sees steps (2s as original)
        // but backend is already running in parallel
        // we don't await backend here — we'll await after the loop
        // so simulation completes visually first
        // (if backend is slower, we'll wait at the end)
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }

      // await backend result (if still running)
      const res = await backendPromise;
      const data = res.data;
      // backend might return { status: "success", timetable: [...] } OR raw array
      const rows = data.timetable ?? data;
      setTimetable(rows);

      toast({
        title: "Schedule Generated Successfully!",
        description: "Optimal timetable created using backend solver",
      });

      setTimeout(() => onTabChange("view"), 800);
    } catch (err: any) {
      console.error("Generation error:", err);
      toast({
        title: "Error",
        description: err?.response?.data?.message ?? "Failed to generate timetable",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
      setProgress(100);
    }
  };

  return (
    <div className="space-y-6">
      {/* Algorithm Overview Grid */}
      <div className="grid md:grid-cols-3 gap-6">
        {algorithms.map((algo, index) => {
          const Icon = algo.icon;
          const isActive = isGenerating && currentPhase >= (algo.phase - 1);
          const isCompleted = !isGenerating && progress === 100 && currentPhase >= (algo.phase - 1);

          return (
            <Card
              key={index}
              className={`transition-all duration-500 ${
                isActive ? 'ring-2 ring-primary shadow-glow' :
                isCompleted ? 'border-green-500 bg-green-50 dark:bg-green-950' : ''
              }`}
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg ${algo.bgColor}`}>
                      <Icon className={`w-6 h-6 ${algo.color}`} />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{algo.name}</CardTitle>
                      <Badge variant="outline">Phase {algo.phase}</Badge>
                    </div>
                  </div>
                  {isCompleted && (
                    <CheckCircle className="w-6 h-6 text-green-500" />
                  )}
                  {isActive && (
                    <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base">
                  {algo.description}
                </CardDescription>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Generation Control */}
      <Card className="bg-gradient-card">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Play className="w-6 h-6 text-primary" />
            <span>Generation Control</span>
          </CardTitle>
          <CardDescription>
            Start the timetable generation process using the multi-phase optimization approach
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {isGenerating && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Current Step:</span>
                <span className="text-sm text-muted-foreground">{generationSteps[currentPhase]}</span>
              </div>
              <Progress value={progress} className="w-full" />
              <div className="text-sm text-muted-foreground text-center">
                {Math.round(progress)}% Complete
              </div>
            </div>
          )}
          <div className="space-y-4">
  <input
    type="file"
    multiple
    onChange={(e) => setFiles(Array.from(e.target.files || []))}
    className="block w-full text-sm text-muted-foreground"
  />

  <Button
    onClick={async () => {
      if (files.length === 0) {
        toast({
          title: "No files selected",
          description: "Please choose at least one input file",
          variant: "destructive",
        });
        return;
      }

      for (const file of files) {
        const formData = new FormData();
        formData.append("file", file);
        await axios.post(`${API}/upload-file`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      toast({
        title: "Files Uploaded",
        description: `${files.length} input file(s) uploaded successfully`,
      });
    }}
  >
    Upload Files
  </Button>
</div>

          <div className="flex justify-center">
            <Button
              variant="hero"
              size="lg"
              onClick={handleGenerate}
              disabled={isGenerating}
              className="px-8"
            >
              {isGenerating ? (
                <>
                  <Clock className="w-5 h-5 mr-2 animate-spin" />
                  Generating Schedule...
                </>
              ) : (
                <>
                  <Brain className="w-5 h-5 mr-2" />
                  Generate Optimal Schedule
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Configuration (left intact) */}
      <Card>
        <CardHeader>
          <CardTitle>Algorithm Configuration</CardTitle>
          <CardDescription>
            Advanced settings for the optimization algorithms
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h4 className="font-semibold">Genetic Algorithm Settings</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Population Size:</span>
                  <Badge variant="outline">100</Badge>
                </div>
                <div className="flex justify-between">
                  <span>Generations:</span>
                  <Badge variant="outline">150</Badge>
                </div>
                <div className="flex justify-between">
                  <span>Mutation Rate:</span>
                  <Badge variant="outline">0.2</Badge>
                </div>
                <div className="flex justify-between">
                  <span>Crossover Rate:</span>
                  <Badge variant="outline">0.8</Badge>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="font-semibold">Optimization Parameters</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Time Slots per Day:</span>
                  <Badge variant="outline">9</Badge>
                </div>
                <div className="flex justify-between">
                  <span>Working Days:</span>
                  <Badge variant="outline">5</Badge>
                </div>
                <div className="flex justify-between">
                  <span>Constraint Weights:</span>
                  <Badge variant="outline">Adaptive</Badge>
                </div>
                <div className="flex justify-between">
                  <span>Parallel Processing:</span>
                  <Badge variant="outline">Enabled</Badge>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ScheduleGenerator;
