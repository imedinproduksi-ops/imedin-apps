#!/bin/bash
sed -i -e '/{[/]\* Label Preview Card Bento \*[/]}/,/{[/]\* Audit Log \& Reprint Toggle \*[/]}/c\
        {/* Label Preview Card Bento */}\
        <div className="bg-slate-50 p-6 rounded-3xl border border-slate-200/80 flex flex-col items-center justify-center space-y-3">\
          <span className="text-[10px] uppercase font-extrabold tracking-wider text-slate-400">\
            Preview Hasil Cetak Label Thermal ({customWidthMm}×{customHeightMm} MM)\
          </span>\
          <div\
            className="bg-white rounded-xl shadow-2xs flex items-center justify-center max-w-md w-full overflow-hidden p-2"\
            style={{ minHeight: "120px" }}\
          >\
            {previewLabelUrl ? (\
              <img src={previewLabelUrl} alt="Label Preview" className="max-w-full object-contain" style={{ maxHeight: "200px" }} />\
            ) : (\
              <p className="text-xs text-slate-400">Memuat preview...</p>\
            )}\
          </div>\
        </div>\
\
        {/* Audit Log & Reprint Toggle */}' src/components/QRGeneratorModal.tsx
