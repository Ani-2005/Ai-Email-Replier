package com.Arnish.Email_reply;

import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;;
@Service
public class EmailGeneratorService {
     private final WebClient webClient;
     public EmailGeneratorService(WebClient webClient){
        this.webClient=webClient;
     }
    @Value("${gemini.api.url}")
    private String geminiApiurl;
    @Value("${Gemini.api.key}")
    private String geminikey;
    public String generateEmailReply(EmailRequest emailRequest){
        
        //1.build a prompt
        String prompt=buildPrompt(emailRequest);
        //craft a request
        Map<String, Object> requestBody = Map.of(
           
            "contents", new Object[] {
               Map.of("parts", new Object[] {
                   Map.of("text", prompt)
               })
            }
        );
        //Do request and get response
        String response=webClient.post().uri(geminiApiurl + "?key=" +geminikey).header("Content-Type","application/json").bodyValue(requestBody).retrieve().bodyToMono(String.class).block();
        //return response;
        return extractResponseContent(response);
    }
   private String extractResponseContent(String response) {
       try{
        ObjectMapper Mapper=new ObjectMapper();
        JsonNode rootNode=Mapper.readTree(response);
       return rootNode.path("candidates").get(0).path("content").path("parts").get(0).path("text").asText();
       
       } catch (Exception e) {
          return "Error parsing response: " + e.getMessage();
       }
      
    }
   /*1 */ private String buildPrompt(EmailRequest emailRequest) {
        
       StringBuilder prompt=new StringBuilder();
       prompt.append("Generate a proffesional reply for the follwing email content.please don't generate a subject line ");
       if (emailRequest.getTone() !=null && !emailRequest.getTone().isEmpty()) {
        prompt.append("use a ").append(emailRequest.getTone()).append(" tone");
       }
       prompt.append("\n original email: \n").append(emailRequest.getEmailContent());
       return prompt.toString();
    }
    
}
