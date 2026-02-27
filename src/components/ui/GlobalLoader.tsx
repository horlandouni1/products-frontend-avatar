import React, { useEffect } from "react";

interface Props {
  isLoading: boolean;
  message?: string;
}

export const GlobalLoader: React.FC<Props> = ({
  isLoading,
  message = "Procesando...",
}) => {
  // Prevenir scroll cuando el loader está activo
  useEffect(() => {
    if (isLoading) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isLoading]);

  if (!isLoading) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Overlay con opacidad baja - se ve el fondo pero ligeramente oscurecido */}
      <div className="fixed inset-0 bg-black bg-opacity-30 transition-opacity" />
      {/* Loader card */}
      <div className="relative bg-white rounded-lg shadow-xl max-w-sm w-full mx-4 transform transition-all animate-fadeIn">
        <div className="p-6">
          <div className="flex flex-col items-center">
            {/* Spinner */}
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 mb-4">
              <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-600 border-t-transparent"></div>
            </div>

            {/* Mensaje */}
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {message}
            </h3>
            <p className="text-sm text-gray-500 text-center">
              Por favor espera un momento...
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
