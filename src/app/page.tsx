'use client';

import { useState } from "react";
import jsPDF from "jspdf";  

const homePage = () => {

  const [handle , setHandle] = useState<string>("");
  const [data , setData] = useState<any>(null);
  const [message , setMessage] = useState<string>("Search for a Codeforces user by entering their handle above.");

  const getUserData = async () : Promise<void> => {

    if(handle.trim() === "") {

      alert("Please enter a Codeforces handle.");
      return;
    }

    try{

      const response = await fetch(`https://codeforces.com/api/user.info?handles=${handle}`);
      const data = await response.json();

      if(data.status !== "OK"){

        setMessage("User not found. Please check the handle and try again.");
      }
      
      setData(data);
    } 
    catch (error){

      console.error("Error fetching user data:", error);
      alert("An error occurred while fetching user data. Please try again later.");
    }
  }

  const generatePDF = async (userData : any) : Promise<void> => {

    try{

      const response = await fetch(`https://codeforces.com/api/user.status?handle=${handle}`);
      const data = await response.json();
      
      const req = await fetch("/api/generateReport" , {
      
        method : "POST" ,
        headers : {"Content-Type" : "application/json"} ,
        body : JSON.stringify({userInfo : userData , userSubmissions : data})
      });

      const res = await req.json();
      
      if(res.ok){

        const pdf = new jsPDF();

        const imgData = await fetch(userData.titlePhoto).then(res => res.blob()).then(blob => new Promise((resolve) => {

          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result);
          reader.readAsDataURL(blob);
        }));

        pdf.addImage(imgData as string, 'JPEG', 80, 10, 50, 50);
      
        pdf.setFontSize(16);
        pdf.text(userData.firstName + " " + userData.lastName, (210 - (userData.firstName.length + userData.lastName.length) * 3) / 2, 70);
        pdf.setFontSize(14);
        pdf.setTextColor(128, 128, 128);
        pdf.text("@" + userData.handle, (210 - userData.handle.length * 3) / 2, 80);
        pdf.setTextColor(0, 0, 0);
        pdf.setLineWidth(0.25);
        pdf.line(10, 85, 200, 85);
        pdf.setTextColor(0, 128, 0); // green
        pdf.text("Rating : " + (userData.rating ?? "Not specified"), 10, 95);
        pdf.setTextColor(255, 0, 0); // red
        pdf.text("Max Rating : " + (userData.maxRating ?? "Not specified"), 10, 105);
        pdf.setTextColor(0, 0, 0); // black
        pdf.text("Country : " + (userData.country ?? "Not specified"), 10, 115);
        pdf.text("Organization : " + (userData.organization ?? "Not specified"), 10, 125);
        pdf.text("Max Rank : " + userData.maxRank, 10, 135);
        pdf.setLineWidth(0.25);
        pdf.line(10, 140, 200, 140);
        
        pdf.text("AI Report :", 10, 150);
        pdf.setFontSize(10);

        const reportLines = res.report.split("\n");
        let yPosition = 160;

        reportLines.forEach((line : string) => {

          const splitLines = pdf.splitTextToSize(line, 190);
          splitLines.forEach((splitLine : string) => {

            if(yPosition > 280){

              pdf.addPage();
              yPosition = 10;
            }

            pdf.text(splitLine, 10, yPosition);
            yPosition += 10;
          });
        });

        pdf.save(`${userData.handle}_codeforces_report.pdf`);
      } 
      else{

        console.error("Error generating PDF report:", res.error);
        alert(res.error);
      }
    } 
    catch (error){

      console.error("Error generating PDF report:", error);
      alert("An error occurred while generating the PDF report. Please try again later.");
    }
  }

  return <div>

    <div className="flex flex-col items-center justify-center p-4">

      <div className="flex w-full max-w-md gap-2">
        <input 
          type="search" 
          placeholder="Search Codeforces Handle" 
          className="border-2 border-gray-300 rounded-lg px-4 py-2 flex-1" 
          value={handle}
          onChange={(e) => setHandle(e.target.value)}
        />
        <button 
          className="bg-blue-500 text-white rounded-lg px-4 py-2 hover:bg-blue-600"
          onClick={getUserData}
        >
          Search
        </button>
      </div>

    </div>

    <div className="flex flex-col items-center justify-center p-4">
      
      {
        data?.status === "OK" ? (

          <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-6 w-full max-w-md hover:shadow-2xl transition-all duration-300">

            <div className="flex flex-col items-center">

              <img
                src={data?.result[0].titlePhoto}
                alt={data?.result[0].handle}
                className="w-[50%] shadow-md object-cover"
              />

              <h2 className="mt-4 text-2xl font-bold text-gray-800">
                {data?.result[0].firstName} {data?.result[0].lastName}
              </h2>

              <p className="text-gray-500 text-sm">
                @{data?.result[0].handle}
              </p>

              <span className="mt-2 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                {data?.result[0].rank}
              </span>

            </div>

            <div className="mt-6 grid grid-cols-2 gap-4">

              <div className="bg-gray-50 rounded-xl p-3 text-center">
                <p className="text-gray-500 text-sm">Rating</p>
                <p className="font-bold text-lg text-green-600">
                  {data?.result[0].rating ?? "Not specified"}
                </p>
              </div>

              <div className="bg-gray-50 rounded-xl p-3 text-center">
                <p className="text-gray-500 text-sm">Max Rating</p>
                <p className="font-bold text-lg text-red-600">
                  {data?.result[0].maxRating ?? "Not specified"}
                </p>
              </div>

            </div>

            <div className="mt-6 border-t pt-4 space-y-2 text-sm text-gray-700">

              <div className="flex justify-between">
                <span>Country</span>
                <span className="font-semibold">
                  {data?.result[0].country ?? "Not specified"}
                </span>
              </div>

              <div className="flex justify-between">
                <span>Organization</span>
                <span className="font-semibold">
                  {data?.result[0].organization ?? "Not specified"}
                </span>
              </div>

              <div className="flex justify-between">
                <span>Max Rank</span>
                <span className="font-semibold capitalize">
                  {data?.result[0].maxRank}
                </span>
              </div>

            </div>

            <div className="mt-6">

              <button
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold py-3 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 shadow-md hover:shadow-lg"
                onClick={() => {generatePDF(data?.result[0])}}
              >
                📄 Export AI Report PDF
              </button>

            </div>

          </div>

        ) : (
          <p className="text-gray-500">{message}</p>
        )
      }
      
    </div>

  </div>
}

export default homePage;