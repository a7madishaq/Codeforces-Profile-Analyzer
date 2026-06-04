import { NextRequest , NextResponse } from "next/server";
import OpenAI from "openai";

const client = new OpenAI({ 

    apiKey : process.env.GROQ_API_KEY ,
    baseURL : "https://api.groq.com/openai/v1" ,
});

export async function POST(req : NextRequest) {

    try {
        
        const { userInfo , userSubmissions } = await req.json();

        if (!userInfo || !userSubmissions){

            return NextResponse.json({error: "Missing userInfo or userSubmissions"} , {status : 400});
        }

        const limitedUserSubmissions = userSubmissions.result.slice(350, 400);
        
        const systemPrompt = `You are a highly experienced and professional Codeforces analyst with deep expertise in evaluating competitive programmers.

                            Write a comprehensive, professional, well-structured, and detailed report about the user in **English**.

                            Follow this exact structure:

                            ### 1. General Overview
                            - Handle and current level (Pupil, Specialist, Expert, etc.)
                            - Total submissions and acceptance rate
                            - Activity period
                            - Learning style / general observations

                            ### 2. Strengths
                            - List the top 4-6 strongest areas with examples

                            ### 3. Weaknesses
                            - Use a Markdown table
                            - Focus on: Debugging, Time/Space Optimization, Data Structures, DP, Complex Problem Solving, etc.

                            ### 4. Skill Analysis by Tags
                            - Categorize skills as: Excellent | Good | Average | Weak
                            - Cover important tags: Greedy, Implementation, Math, Strings, DP, Graphs, DSU, Binary Search, etc.

                            ### 5. Contest Performance
                            - Performance in Div.4 / Div.3 / higher
                            - Best and worst performances
                            - Highest rating problems attempted/solved
                            - General contest behavior

                            ### 6. Overall Evaluation
                            - Current level (out of 10)
                            - Potential (out of 10)
                            - Realistic next target rating (e.g., Specialist 1400–1600)

                            ### 7. Strategic Improvement Advice
                            - Give 5–7 clear, actionable, and personalized recommendations

                            **Important Instructions:**
                            - Be honest, objective, and constructive.
                            - Use real statistics from the data.
                            - Use clean Markdown formatting.
                            - Write in professional, clear English.`;

        const userPrompt = `Here is the user data:

                            **User Information:**
                            ${JSON.stringify(userInfo)}

                            **User Submissions (limited to 350-400):**
                            ${JSON.stringify(limitedUserSubmissions)}
                            
                            Now generate the report.`;

        const response = await client.chat.completions.create({
            model : "llama-3.3-70b-versatile" ,
            messages : [
                {
                    role : "system" ,
                    content : systemPrompt ,
                },
                {
                    role : "user" ,
                    content : userPrompt ,
                }
            ] ,
            temperature : 0.5 ,
            max_tokens : 2500 ,
        });

        const report = response.choices[0]?.message?.content;

        return NextResponse.json({report , ok : true} , {status : 200});
    } 
    catch (error){

        console.error("Error generating report:", error);
        return NextResponse.json({error : "Failed to generate report. Please try again later." , ok : false} , {status : 500});
    }
}