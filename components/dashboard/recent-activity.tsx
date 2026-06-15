import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { getInitials, formatRelativeTime } from "@/lib/utils";

interface Activity {
  id: string;
  action: string;
  createdAt: Date;
  user: { id: string; name: string | null; image: string | null };
  task?: { id: string; title: string } | null;
  project?: { id: string; name: string; color: string } | null;
}

interface RecentActivityProps {
  activities: Activity[];
}

export function RecentActivity({ activities }: RecentActivityProps) {
  return (
    <Card className="border-0 shadow-sm">
      <CardHeader>
        <CardTitle className="text-base">Recent Activity</CardTitle>
        <CardDescription>What&apos;s happening in your workspace</CardDescription>
      </CardHeader>
      <CardContent className="px-4">
        <ScrollArea className="h-[320px]">
          {activities.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No activity yet</p>
          ) : (
            <div className="space-y-1">
              {activities.map((activity) => (
                <div key={activity.id} className="flex gap-3 py-2.5 border-b last:border-0">
                  <Avatar className="h-7 w-7 shrink-0 mt-0.5">
                    <AvatarImage src={activity.user.image ?? ""} />
                    <AvatarFallback className="text-[10px]">
                      {getInitials(activity.user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs leading-snug">
                      <span className="font-medium">{activity.user.name}</span>
                      {" "}{activity.action}
                      {activity.task && (
                        <span className="font-medium"> &ldquo;{activity.task.title}&rdquo;</span>
                      )}
                      {activity.project && !activity.task && (
                        <span> in{" "}
                          <span className="font-medium" style={{ color: activity.project.color }}>
                            {activity.project.name}
                          </span>
                        </span>
                      )}
                    </p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      {formatRelativeTime(activity.createdAt)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
