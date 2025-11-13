"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  FileText,
  FilePlus,
  Users,
  Clock,
  CheckCircle2,
  Plus,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface DashboardClientProps {
  userName: string;
  userRole: string;
  stats: {
    totalArticles: number;
    draftArticles: number;
    publishedArticles: number;
    totalUsers: number;
  };
  recentArticles: Array<{
    id: string;
    title: string;
    slug: string;
    status: string;
    updatedAt: Date;
    author: {
      name: string;
      email: string;
    };
  }>;
}

const statusColors = {
  DRAFT: "bg-yellow-100 text-yellow-800",
  REVIEW: "bg-blue-100 text-blue-800",
  PUBLISHED: "bg-green-100 text-green-800",
  ARCHIVED: "bg-gray-100 text-gray-800",
};

export default function DashboardClient({
  userName,
  userRole,
  stats,
  recentArticles,
}: DashboardClientProps) {
  const router = useRouter();

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900">
          Welcome back, {userName}!
        </h2>
        <p className="mt-1 text-gray-600">
          Here's what's happening with your content today.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Total Articles */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Articles
            </CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalArticles}</div>
            <p className="text-xs text-muted-foreground mt-1">
              All articles in the system
            </p>
          </CardContent>
        </Card>

        {/* Drafts */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Drafts</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.draftArticles}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Articles in draft
            </p>
          </CardContent>
        </Card>

        {/* Published */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Published</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.publishedArticles}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Articles published
            </p>
          </CardContent>
        </Card>

        {/* Users (only for ADMIN) */}
        {userRole === "ADMIN" && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalUsers}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Total system users
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button onClick={() => router.push("/admin/articles/new")}>
            <Plus className="mr-2 h-4 w-4" />
            New Article
          </Button>
          <Button
            variant="outline"
            onClick={() => router.push("/admin/pages/new")}
          >
            <FilePlus className="mr-2 h-4 w-4" />
            New Page
          </Button>
          <Button
            variant="outline"
            onClick={() => router.push("/admin/media")}
          >
            <Plus className="mr-2 h-4 w-4" />
            Upload Media
          </Button>
        </CardContent>
      </Card>

      {/* Recent Articles */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Articles</CardTitle>
          <Link href="/admin/articles">
            <Button variant="ghost" size="sm">
              View all
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {recentArticles.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <FileText className="h-12 w-12 text-gray-400 mb-3" />
              <p className="text-gray-500">No articles yet</p>
              <p className="text-sm text-gray-400 mt-1">
                Create your first article to get started
              </p>
              <Button
                className="mt-4"
                onClick={() => router.push("/admin/articles/new")}
              >
                <Plus className="mr-2 h-4 w-4" />
                Create Article
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {recentArticles.map((article) => (
                <Link
                  key={article.id}
                  href={`/admin/articles/${article.id}/edit`}
                  className="flex items-center justify-between rounded-lg border border-gray-200 p-4 transition-colors hover:bg-gray-50"
                >
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">
                      {article.title}
                    </h3>
                    <div className="mt-1 flex items-center gap-2 text-sm text-gray-500">
                      <span>by {article.author.name}</span>
                      <span>•</span>
                      <span>
                        {formatDistanceToNow(new Date(article.updatedAt), {
                          addSuffix: true,
                        })}
                      </span>
                    </div>
                  </div>
                  <Badge
                    className={
                      statusColors[article.status as keyof typeof statusColors]
                    }
                  >
                    {article.status}
                  </Badge>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
