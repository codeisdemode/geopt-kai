import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Sidebar } from "@/components/ui/sidebar";
import { Header } from "@/components/layout/header";
import { AddWebsiteDialog } from "@/components/websites/add-website-dialog";
import { Link } from "wouter";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatTimeAgo, truncateUrl } from "@/lib/utils";
import { Website } from "@/types";
import { RiGlobalLine, RiSearchLine, RiRefreshLine, RiEyeLine } from "react-icons/ri";

export default function Websites() {
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch websites data
  const { data: websites = [], isLoading: websitesLoading } = useQuery({
    queryKey: ["/api/websites"],
  });

  // Filter websites based on search query
  const filteredWebsites = (websites as Website[]).filter((website) => 
    website.url.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen flex">
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        <Header />
        
        <main className="flex-1 overflow-auto p-4 md:p-6 bg-gray-50">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Websites</h1>
              <p className="text-gray-600 mt-1">Manage and analyze your websites</p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
              <div className="relative flex-grow">
                <RiSearchLine className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Input
                  placeholder="Search websites..."
                  className="pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <AddWebsiteDialog />
            </div>
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle>Your Websites</CardTitle>
              <CardDescription>Manage and analyze your websites for AI optimization</CardDescription>
            </CardHeader>
            <CardContent>
              {websitesLoading ? (
                <div className="text-center py-8">Loading...</div>
              ) : filteredWebsites.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500 mb-4">
                    {searchQuery 
                      ? "No websites match your search query" 
                      : "You haven't added any websites yet"}
                  </p>
                  {!searchQuery && <AddWebsiteDialog />}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Website</TableHead>
                        <TableHead>AI Visibility</TableHead>
                        <TableHead>Schema Coverage</TableHead>
                        <TableHead>E-E-A-T Score</TableHead>
                        <TableHead>Last Crawled</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredWebsites.map((website) => (
                        <TableRow key={website.id}>
                          <TableCell>
                            <div className="flex items-center">
                              <div className="flex-shrink-0 h-8 w-8 bg-gray-100 rounded-md flex items-center justify-center text-gray-500">
                                <RiGlobalLine />
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-medium text-gray-900">
                                  {truncateUrl(website.url)}
                                </div>
                                <div className="text-xs text-gray-500">
                                  {website.pageCount || 0} pages indexed
                                </div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center">
                              <span className="text-sm font-medium text-gray-900 mr-2">
                                {website.metrics?.aiVisibilityScore ? website.metrics.aiVisibilityScore.toFixed(0) : "-"}
                              </span>
                              <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                <div
                                  className="bg-primary-500 h-full rounded-full"
                                  style={{
                                    width: `${website.metrics?.aiVisibilityScore || 0}%`,
                                  }}
                                ></div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center">
                              <span className="text-sm font-medium text-gray-900 mr-2">
                                {website.metrics?.semanticCoverage ? website.metrics.semanticCoverage.toFixed(0) + '%' : "-"}
                              </span>
                              <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                <div
                                  className="bg-secondary-500 h-full rounded-full"
                                  style={{
                                    width: `${website.metrics?.semanticCoverage || 0}%`,
                                  }}
                                ></div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center">
                              <span className="text-sm font-medium text-gray-900 mr-2">
                                {website.metrics?.eeatScore ? website.metrics.eeatScore.toFixed(0) : "-"}
                              </span>
                              <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                <div
                                  className="bg-info-500 h-full rounded-full"
                                  style={{
                                    width: `${website.metrics?.eeatScore || 0}%`,
                                  }}
                                ></div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-sm text-gray-500">
                            {website.updatedAt ? formatTimeAgo(website.updatedAt) : "-"}
                          </TableCell>
                          <TableCell>
                            <div className="flex space-x-2">
                              <Link href={`/websites/${website.id}`}>
                                <Button size="icon" variant="ghost">
                                  <RiEyeLine className="h-4 w-4" />
                                </Button>
                              </Link>
                              <Button size="icon" variant="ghost">
                                <RiRefreshLine className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}
