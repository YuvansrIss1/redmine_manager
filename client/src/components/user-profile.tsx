import { useQuery } from "@tanstack/react-query";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface UserProfile {
  id: number;
  name: string;
  email: string;
  firstname: string;
  lastname: string;
  initials: string;
  login?: string;
}

export default function UserProfile() {
  const { data: user, isLoading } = useQuery<UserProfile>({
    queryKey: ['/api/user/profile'],
    queryFn: async () => {
      const response = await fetch('/api/user/profile');
      if (!response.ok) throw new Error('Failed to fetch user profile');
      return response.json();
    },
  });

  if (isLoading) {
    return <Skeleton className="h-10 w-10 rounded-full" />;
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Avatar className="cursor-pointer hover:ring-2 hover:ring-blue-400 transition-all">
            <AvatarImage 
              src={`https://api.dicebear.com/7.x/initials/svg?seed=${user?.name}&backgroundColor=orange`}
              alt={user?.name || 'User'}
            />
            <AvatarFallback className="bg-orange-500 text-white font-semibold">
              {user?.initials || 'U'}
            </AvatarFallback>
          </Avatar>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="bg-slate-800 border-slate-600">
          <div className="text-center">
            <p className="font-medium">{user?.name}</p>
            <p className="text-sm text-gray-400">{user?.email}</p>
            {user?.login && (
              <p className="text-xs text-gray-500">@{user.login}</p>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}