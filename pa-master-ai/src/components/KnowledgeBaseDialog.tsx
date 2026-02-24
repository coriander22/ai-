
import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Database, FileSpreadsheet, FileText, Upload, AlertCircle, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

export function KnowledgeBaseDialog() {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('excel');
  const [excelFile, setExcelFile] = useState<File | null>(null);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [excelMode, setExcelMode] = useState('append');
  const [pdfMode, setPdfMode] = useState('append');
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'excel' | 'pdf') => {
    if (e.target.files && e.target.files[0]) {
      if (type === 'excel') setExcelFile(e.target.files[0]);
      else setPdfFile(e.target.files[0]);
    }
  };

  const handleUpload = async (type: 'excel' | 'pdf') => {
    const file = type === 'excel' ? excelFile : pdfFile;
    const mode = type === 'excel' ? excelMode : pdfMode;
    
    if (!file) {
      toast.error('请先选择文件');
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('mode', mode);

    try {
      const endpoint = type === 'excel' ? '/api/upload/excel' : '/api/upload/pdf';
      // Assuming API is on localhost:8000, need to check if Vite proxy is set up or use absolute URL
      // Vite config usually sets proxy. If not, we might need full URL.
      // Based on server.py running on 8000 and frontend on 8080.
      // Let's assume proxy or direct call. If direct call, we need CORS (server.py has CORS).
      const response = await fetch(`http://localhost:8000${endpoint}`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Upload failed');
      }

      const result = await response.json();
      toast.success(result.message || '更新成功');
      setOpen(false);
      
      // Reset state
      if (type === 'excel') setExcelFile(null);
      else setPdfFile(null);
      
    } catch (error: any) {
      console.error('Upload error:', error);
      toast.error(`更新失败: ${error.message}`);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground">
          <Database size={16} />
          <span className="hidden sm:inline">更新知识库</span>
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>知识库更新</DialogTitle>
          <DialogDescription>
            支持上传 Excel 题库和 PDF 文档以更新系统知识库。
          </DialogDescription>
        </DialogHeader>
        
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="excel" className="flex items-center gap-2">
              <FileSpreadsheet size={16} />
              Excel 题库
            </TabsTrigger>
            <TabsTrigger value="pdf" className="flex items-center gap-2">
              <FileText size={16} />
              PDF 文档
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="excel" className="space-y-4 py-4">
            <div className="rounded-md bg-muted p-4 text-sm text-muted-foreground">
              <p className="font-medium text-foreground mb-1">说明：</p>
              <ul className="list-disc pl-4 space-y-1">
                <li>仅支持 .xlsx 格式</li>
                <li>Sheet1: 名词解释（第一列为名词）</li>
                <li>Sheet2: 简答题/真题（包含"考点"、"真题"列）</li>
              </ul>
            </div>
            
            <div className="grid w-full max-w-sm items-center gap-1.5">
              <Label htmlFor="excel-file">选择文件</Label>
              <Input id="excel-file" type="file" accept=".xlsx,.xls" onChange={(e) => handleFileChange(e, 'excel')} />
            </div>
            
            <div className="space-y-2">
              <Label>更新模式</Label>
              <RadioGroup value={excelMode} onValueChange={setExcelMode} className="flex flex-col space-y-1">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="append" id="excel-append" />
                  <Label htmlFor="excel-append">保留原文件（增量更新）</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="overwrite" id="excel-overwrite" />
                  <Label htmlFor="excel-overwrite">覆盖原文件（完全替换）</Label>
                </div>
              </RadioGroup>
            </div>
            
            <Button onClick={() => handleUpload('excel')} disabled={isUploading || !excelFile} className="w-full">
              {isUploading ? '更新中...' : '开始更新 Excel 题库'}
              {!isUploading && <Upload className="ml-2 h-4 w-4" />}
            </Button>
          </TabsContent>
          
          <TabsContent value="pdf" className="space-y-4 py-4">
            <div className="rounded-md bg-muted p-4 text-sm text-muted-foreground">
              <p className="font-medium text-foreground mb-1">说明：</p>
              <ul className="list-disc pl-4 space-y-1">
                <li>仅支持 .pdf 格式</li>
                <li>用于 RAG 检索和案例分析</li>
                <li>更新后会自动重建向量索引（可能需要几秒钟）</li>
              </ul>
            </div>
            
            <div className="grid w-full max-w-sm items-center gap-1.5">
              <Label htmlFor="pdf-file">选择文件</Label>
              <Input id="pdf-file" type="file" accept=".pdf" onChange={(e) => handleFileChange(e, 'pdf')} />
            </div>
            
            <div className="space-y-2">
              <Label>更新模式</Label>
              <RadioGroup value={pdfMode} onValueChange={setPdfMode} className="flex flex-col space-y-1">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="append" id="pdf-append" />
                  <Label htmlFor="pdf-append">保留原文件（添加新文档）</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="overwrite" id="pdf-overwrite" />
                  <Label htmlFor="pdf-overwrite">覆盖原文件（清空旧文档）</Label>
                </div>
              </RadioGroup>
            </div>
            
            <Button onClick={() => handleUpload('pdf')} disabled={isUploading || !pdfFile} className="w-full">
              {isUploading ? '更新中...' : '开始更新 PDF 文档'}
              {!isUploading && <Upload className="ml-2 h-4 w-4" />}
            </Button>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
