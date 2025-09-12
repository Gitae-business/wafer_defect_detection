'use client'
import WaferDefectPredict from "@/components/WaferDefectPredict";
import WaferMapDisplay from "@/components/WaferMapDisplay";
import { Suspense, useEffect, useState } from "react";
import {
  MdOutlineKeyboardArrowLeft,
  MdOutlineKeyboardArrowRight,
} from "react-icons/md";

interface WaferData {
  id: string;
  waferMap: number[][];
  dieSize: number;
  lotName: string;
  trianTestLabel: string;
  failureType: string;
  waferMapDim: number[];
}

const ITEMS_PER_PAGE = 10;

function WaferList() {
  const [wafers, setWafers] = useState<WaferData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageHistory, setPageHistory] = useState<(string | null)[]>([null]);
  const [nextPageId, setNextPageId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchWafers = async (lastId: string | null) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/waferMaps?limit=${ITEMS_PER_PAGE}&lastVisibleId=${lastId || ''}`);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'An unknown error occurred.');
      }
      const { data, lastVisibleId } = await response.json();
      setWafers(data);
      setNextPageId(lastVisibleId);
    } catch (err: unknown) {
      console.error("Failed to fetch wafers:", err);
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unknown error occurred.');
      }
      setWafers([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchWafers(pageHistory[pageHistory.length - 1]);
  }, [pageHistory]);

  const handleNext = () => {
    if (nextPageId) {
      setPageHistory([...pageHistory, nextPageId]);
      setCurrentPage(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentPage > 1) {
      setPageHistory(pageHistory.slice(0, -1));
      setCurrentPage(prev => prev - 1);
    }
  };

  if (isLoading) {
    return <LoadingAnimation />;
  }

  if (error) {
    return <div className="text-center text-red-500 font-semibold">Error: {error}</div>;
  }

  if (wafers.length === 0) {
    return <div className="text-center text-gray-500 font-semibold">No wafer data found.</div>;
  }

  return (
    <div>
      {wafers.map((wafer, index) => (
        <div
          key={wafer.id}
          className="p-4 mb-3 bg-white rounded-lg shadow-md border border-gray-200"
        >
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            Wafer #{(currentPage - 1) * ITEMS_PER_PAGE + index + 1}
          </h2>
          <div className="text-sm text-gray-600 space-y-1">
            <p><span className="font-medium text-gray-800">Failure Type:</span> {wafer.failureType}</p>
            <p><span className="font-medium text-gray-800">Lot Name:</span> {wafer.lotName}</p>
          </div>
          <div className="mt-4 mx-auto flex justify-center w-full max-w-lg h-auto aspect-square">
            <WaferMapDisplay waferMap={wafer.waferMap} />
          </div>
          <WaferDefectPredict
            waferMap={wafer.waferMap}
            failureType={wafer.failureType}
          />
        </div>
      ))}

      {/** Pagination */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 h-12 rounded flex flex-row shadow-md">
        <button
          className="rounded-l size-12 cursor-pointer border border-neutral-200 bg-white hover:bg-neutral-200 flex items-center justify-center text-2xl text-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
          onClick={handlePrev}
          disabled={currentPage === 1}
        >
          <MdOutlineKeyboardArrowLeft />
        </button>
        <div className="px-6 h-full flex items-center border-y border-neutral-200 bg-white font-bold text-md">
          Page {currentPage}
        </div>
        <button
          className="rounded-r size-12 cursor-pointer border border-neutral-200 bg-white hover:bg-neutral-200 flex items-center justify-center text-2xl text-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
          onClick={handleNext}
          disabled={!nextPageId}
        >
          <MdOutlineKeyboardArrowRight />
        </button>
      </div>
    </div>
  );
}

function LoadingAnimation() {
  return (
    <div className="flex justify-center items-center p-10">
      <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-500"></div>
    </div>
  );
}

export default function Home() {
  return (
    <div className="">
      <div className='font-bold text-2xl'>Wafer Map Defect Detection</div>
      <div className="mb-4">
        <p>모든 불량 종류에 따라 100개씩 무작위 샘플링한 데이터입니다.</p>
        <p>{`'Predict'`} 버튼을 통해 모델을 직접 동작시켜 볼 수 있습니다.</p>
      </div>

      <div className="border w-full border-neutral-300 mb-3"></div>

      <Suspense fallback={<LoadingAnimation />}>
        <WaferList />
      </Suspense>
    </div>
  );
}