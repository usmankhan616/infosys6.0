import com.google.api.client.auth.oauth2.BearerToken;
import com.google.api.client.auth.oauth2.Credential;
import com.google.api.client.auth.oauth2.TokenResponse;
import com.google.api.client.googleapis.javanet.GoogleNetHttpTransport;
import com.google.api.client.http.HttpTransport;
import com.google.api.client.json.JsonFactory;
import com.google.api.client.json.gson.GsonFactory;
import com.google.api.services.calendar.Calendar;
import com.google.api.services.calendar.model.*;

import java.io.IOException;
import java.security.GeneralSecurityException;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.Collections;
import java.util.UUID;

public class GoogleMeetTest {
        public static void main(String[] args) {
                String clientId = "YOUR_GOOGLE_CLIENT_ID";
                String clientSecret = "YOUR_GOOGLE_CLIENT_SECRET";
                String refreshToken = "YOUR_GOOGLE_REFRESH_TOKEN";

                JsonFactory JSON_FACTORY = GsonFactory.getDefaultInstance();
                try {
                        HttpTransport HTTP_TRANSPORT = GoogleNetHttpTransport.newTrustedTransport();

                        TokenResponse tokenResponse = new TokenResponse();
                        tokenResponse.setRefreshToken(refreshToken);

                        Credential credential = new Credential.Builder(BearerToken.authorizationHeaderAccessMethod())
                                        .setTransport(HTTP_TRANSPORT)
                                        .setJsonFactory(JSON_FACTORY)
                                        .setTokenServerEncodedUrl("https://oauth2.googleapis.com/token")
                                        .setClientAuthentication(new com.google.api.client.http.BasicAuthentication(
                                                        clientId, clientSecret))
                                        .build()
                                        .setFromTokenResponse(tokenResponse);

                        Calendar service = new Calendar.Builder(HTTP_TRANSPORT, JSON_FACTORY, credential)
                                        .setApplicationName("Test")
                                        .build();

                        Event event = new Event()
                                        .setSummary("Test Meeting")
                                        .setDescription("Testing Google Meet Generation");

                        ZonedDateTime zdtStart = ZonedDateTime.now(ZoneId.systemDefault()).plusMinutes(5);
                        ZonedDateTime zdtEnd = zdtStart.plusHours(1);

                        event.setStart(new EventDateTime()
                                        .setDateTime(new com.google.api.client.util.DateTime(
                                                        zdtStart.toInstant().toEpochMilli())));
                        event.setEnd(new EventDateTime()
                                        .setDateTime(new com.google.api.client.util.DateTime(
                                                        zdtEnd.toInstant().toEpochMilli())));

                        ConferenceData conferenceData = new ConferenceData();
                        CreateConferenceRequest createConferenceRequest = new CreateConferenceRequest();
                        createConferenceRequest.setRequestId(UUID.randomUUID().toString());
                        ConferenceSolutionKey conferenceSolutionKey = new ConferenceSolutionKey();
                        conferenceSolutionKey.setType("hangoutsMeet");
                        createConferenceRequest.setConferenceSolutionKey(conferenceSolutionKey);
                        conferenceData.setCreateRequest(createConferenceRequest);
                        event.setConferenceData(conferenceData);

                        event = service.events().insert("primary", event)
                                        .setConferenceDataVersion(1)
                                        .execute();

                        System.out.println("Success! Link: " + event.getHangoutLink());

                } catch (Exception e) {
                        e.printStackTrace();
                }
        }
}
