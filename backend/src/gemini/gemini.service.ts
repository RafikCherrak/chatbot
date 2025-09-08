import { Content, GoogleGenerativeAI } from '@google/generative-ai';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class GeminiService {
  private genAi: GoogleGenerativeAI;

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('GOOGLE_API_KEY');
    this.genAi = new GoogleGenerativeAI(apiKey as string);
  }

  // eslint-disable-next-line @typescript-eslint/require-await
  async getGemini(message: string, history: Content[]) {
    console.log('GeminiService: getGemini called', message);
    try {
      const model = this.genAi.getGenerativeModel({
        model: 'gemini-1.5-flash',
      });
      const chat = model.startChat({ history });
      const result = await chat.sendMessage(message);
      const response = result.response;
      const text = response.text();
      console.log('response:', response);
      console.log('Gemini chat response:', text);
      return {
        reply: text,
      };
    } catch (error) {
      throw new Error(`Error fetching Gemini response: ${error}`);
    }
  }
}
