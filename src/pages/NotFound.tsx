import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Truck } from "lucide-react";

const NotFound = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4">
      <div className="p-4 bg-primary/10 rounded-full mb-6">
        <Truck className="h-12 w-12 text-primary" />
      </div>
      <h1 className="text-4xl font-bold mb-2">404</h1>
      <p className="text-xl text-muted-foreground mb-6">Page not found</p>
      <Button asChild>
        <Link to="/dashboard">Go to Dashboard</Link>
      </Button>
    </div>
  );
};

export default NotFound;
