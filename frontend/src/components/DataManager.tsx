import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Users, BookOpen, GraduationCap, Upload, Download, Plus, Edit } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const DataManager = () => {
  const { toast } = useToast();
  const [activeDataTab, setActiveDataTab] = useState("students");

  // Sample data (in real app, this would come from API/state management)
  const studentsData = [
    { id: "STU0001", program: "BE-IT", semester: 1, status: "Active" },
    { id: "STU0002", program: "BE-IT", semester: 1, status: "Active" },
    { id: "STU0003", program: "BE-CS", semester: 2, status: "Active" },
  ];

  const coursesData = [
    { id: "CRS001", name: "Data Structures", type: "Core", credits: 3, duration: 1, maxSize: 90 },
    { id: "CRS002", name: "Database Systems", type: "Core", credits: 4, duration: 1, maxSize: 93 },
    { id: "CRS008", name: "Programming Lab", type: "Lab", credits: 4, duration: 2, maxSize: 31 },
    { id: "CRS010", name: "Machine Learning", type: "Elective", credits: 4, duration: 1, maxSize: 97 },
  ];

  const facultyData = [
    { id: "FAC001", name: "Dr. Smith", department: "Computer Science", expertise: ["CRS001", "CRS002"] },
    { id: "FAC002", name: "Prof. Johnson", department: "Information Technology", expertise: ["CRS008", "CRS010"] },
  ];

  const handleImport = (dataType: string) => {
    toast({
      title: "Import Started",
      description: `Importing ${dataType} data from CSV file...`,
    });
  };

  const handleExport = (dataType: string) => {
    toast({
      title: "Export Complete",
      description: `${dataType} data exported successfully!`,
    });
  };

  const renderDataTable = (dataType: string, data: any[], columns: string[]) => {
    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div className="space-x-2">
            <Button variant="outline" size="sm" onClick={() => handleImport(dataType)}>
              <Upload className="w-4 h-4 mr-2" />
              Import CSV
            </Button>
            <Button variant="outline" size="sm" onClick={() => handleExport(dataType)}>
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
          </div>
          <Button size="sm">
            <Plus className="w-4 h-4 mr-2" />
            Add New
          </Button>
        </div>
        
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                {columns.map((column) => (
                  <TableHead key={column}>{column}</TableHead>
                ))}
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.slice(0, 5).map((row, index) => (
                <TableRow key={index}>
                  {columns.map((column) => (
                    <TableCell key={column}>
                      {column === "Status" ? (
                        <Badge variant={row.status === "Active" ? "default" : "secondary"}>
                          {row.status || row[column.toLowerCase()]}
                        </Badge>
                      ) : column === "Type" ? (
                        <Badge 
                          variant={
                            row.type === "Core" ? "default" : 
                            row.type === "Lab" ? "secondary" : "outline"
                          }
                        >
                          {row.type}
                        </Badge>
                      ) : (
                        row[column.toLowerCase().replace(" ", "")] || 
                        row[column.toLowerCase()] ||
                        (column === "Name" ? row.name : "") ||
                        (column === "Program" ? row.program : "") ||
                        (column === "Semester" ? row.semester : "") ||
                        (column === "Credits" ? row.credits : "") ||
                        (column === "Duration" ? `${row.duration}h` : "") ||
                        (column === "Max Size" ? row.maxSize : "") ||
                        (column === "Department" ? row.department : "") ||
                        (column === "Expertise" ? row.expertise?.join(", ") : "")
                      )}
                    </TableCell>
                  ))}
                  <TableCell>
                    <Button variant="ghost" size="sm">
                      <Edit className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-foreground">Data Management</h2>
          <p className="text-muted-foreground">Manage students, courses, and faculty information</p>
        </div>
      </div>

      <Tabs value={activeDataTab} onValueChange={setActiveDataTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="students" className="flex items-center space-x-2">
            <Users className="w-4 h-4" />
            <span>Students</span>
          </TabsTrigger>
          <TabsTrigger value="courses" className="flex items-center space-x-2">
            <BookOpen className="w-4 h-4" />
            <span>Courses</span>
          </TabsTrigger>
          <TabsTrigger value="faculty" className="flex items-center space-x-2">
            <GraduationCap className="w-4 h-4" />
            <span>Faculty</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="students" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Users className="w-5 h-5 text-primary" />
                <span>Student Records</span>
              </CardTitle>
              <CardDescription>
                Manage student enrollments and program assignments ({studentsData.length} total)
              </CardDescription>
            </CardHeader>
            <CardContent>
              {renderDataTable("students", studentsData, ["ID", "Program", "Semester", "Status"])}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="courses" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BookOpen className="w-5 h-5 text-secondary" />
                <span>Course Catalog</span>
              </CardTitle>
              <CardDescription>
                Manage course offerings and scheduling requirements ({coursesData.length} total)
              </CardDescription>
            </CardHeader>
            <CardContent>
              {renderDataTable("courses", coursesData, ["ID", "Name", "Type", "Credits", "Duration", "Max Size"])}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="faculty" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <GraduationCap className="w-5 h-5 text-academic-green" />
                <span>Faculty Directory</span>
              </CardTitle>
              <CardDescription>
                Manage faculty information and course expertise ({facultyData.length} total)
              </CardDescription>
            </CardHeader>
            <CardContent>
              {renderDataTable("faculty", facultyData, ["ID", "Name", "Department", "Expertise"])}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DataManager;