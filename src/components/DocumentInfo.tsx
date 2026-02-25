import React from 'react';
import { FileText, Share2, Download, Star, Eye } from 'lucide-react';
import { documentInfo } from '../data/mockData';

const DocumentInfo: React.FC = () => {
  return (
    <div className="flex flex-col h-full bg-white p-6 overflow-y-auto font-sans text-left">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900 mb-2">{documentInfo.title}</h1>
        <div className="flex items-center text-sm text-gray-600 mb-4">
          <span className="mr-4">{documentInfo.author}</span>
          <span>{documentInfo.institution}</span>
        </div>
        
        {/* Stats Row */}
        <div className="flex justify-between border-t border-b border-gray-100 py-3 mb-4">
          <div className="flex flex-col items-center">
            <span className="text-[10px] text-gray-500 mb-1 flex items-center"><Download size={10} className="mr-1"/>下载次数</span>
            <span className="font-bold text-base">{documentInfo.stats.downloads}</span>
          </div>
          <div className="flex flex-col items-center">
             <span className="text-[10px] text-gray-500 mb-1 flex items-center"><Eye size={10} className="mr-1"/>查看次数</span>
            <span className="font-bold text-base">{documentInfo.stats.views}</span>
          </div>
          <div className="flex flex-col items-center">
             <span className="text-[10px] text-gray-500 mb-1 flex items-center"><Share2 size={10} className="mr-1"/>分享次数</span>
            <span className="font-bold text-base">{documentInfo.stats.shares}</span>
          </div>
          <div className="flex flex-col items-center">
             <span className="text-[10px] text-gray-500 mb-1 flex items-center"><Star size={10} className="mr-1"/>收藏人数</span>
            <span className="font-bold text-base">{documentInfo.stats.favorites}</span>
          </div>
        </div>

        {/* Abstract */}
        <div className="mb-4">
          <p className="text-xs text-gray-700 leading-relaxed text-left">
            {documentInfo.abstract}
          </p>
        </div>

        {/* Keywords */}
        <div className="mb-6">
            <div className="flex justify-between items-center mb-2">
                 <h3 className="text-sm font-bold text-gray-900">知识标签</h3>
                 <button className="text-xs text-blue-500 flex items-center hover:underline">
                    + 添加标签
                 </button>
            </div>
          <div className="flex flex-wrap gap-2">
            {documentInfo.keywords.map((keyword, index) => (
              <span key={index} className="px-2 py-1 bg-blue-50 text-blue-600 text-xs rounded-md cursor-pointer hover:bg-blue-100 transition-colors">
                {keyword}
              </span>
            ))}
          </div>
        </div>

         {/* Basic Info */}
         <div className="mb-4">
            <h3 className="text-xs font-bold text-gray-900 mb-2">基本信息</h3>
            <div className="text-xs text-gray-600 space-y-1 text-left">
                <p>上传： 2025-07-03</p>
                <p>分类： 行业会议与论文等-论文集</p>
            </div>
         </div>


        {/* Related Docs */}
        <div>
          <h3 className="text-sm font-bold text-gray-900 mb-3">相关推荐</h3>
          <ul className="space-y-3">
            {documentInfo.relatedDocs.map((doc, index) => (
              <li key={index} className="flex items-start group cursor-pointer">
                <FileText className="w-4 h-4 text-blue-500 mt-1 mr-2 flex-shrink-0" />
                <span className="text-sm text-gray-700 group-hover:text-blue-600 transition-colors text-left line-clamp-1">
                  {doc}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default DocumentInfo;
