package com.petcare.app.service;

import com.google.api.client.auth.oauth2.BearerToken;
import com.google.api.client.auth.oauth2.Credential;
import com.google.api.client.auth.oauth2.TokenResponse;
import com.google.api.client.googleapis.javanet.GoogleNetHttpTransport;
import com.google.api.client.http.HttpTransport;
import com.google.api.client.json.JsonFactory;
import com.google.api.client.json.gson.GsonFactory;
import com.google.api.services.calendar.Calendar;
import com.google.api.services.calendar.model.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.security.GeneralSecurityException;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Collections;
import java.util.UUID;

@Service
public class GoogleCalendarService {

        @Value("${google.client-id}")
        private String clientId;

        @Value("${google.client-secret}")
        private String clientSecret;

        @Value("${google.refresh-token}")
        private String refreshToken;

        private static final String APPLICATION_NAME = "Pet Care App";
        private static final JsonFactory JSON_FACTORY = GsonFactory.getDefaultInstance();

        public String createGoogleMeet(String summary, LocalDateTime startTime, java.util.List<String> attendeeEmails)
                        throws IOException, GeneralSecurityException {
                System.out.println("Initiating Google Meet generation...");
                final HttpTransport HTTP_TRANSPORT = GoogleNetHttpTransport.newTrustedTransport();

                // Use refresh token to get a credential
                TokenResponse tokenResponse = new TokenResponse();
                tokenResponse.setRefreshToken(refreshToken);
                System.out.println("Using Client ID: " + clientId.substring(0, 10) + "...");

                Credential credential = new Credential.Builder(BearerToken.authorizationHeaderAccessMethod())
                                .setTransport(HTTP_TRANSPORT)
                                .setJsonFactory(JSON_FACTORY)
                                .setTokenServerEncodedUrl("https://oauth2.googleapis.com/token")
                                .setClientAuthentication(new com.google.api.client.http.BasicAuthentication(clientId,
                                                clientSecret))
                                .build()
                                .setFromTokenResponse(tokenResponse);

                System.out.println("Credential built. Creating Calendar service...");

                Calendar service = new Calendar.Builder(HTTP_TRANSPORT, JSON_FACTORY, credential)
                                .setApplicationName(APPLICATION_NAME)
                                .build();

                Event event = new Event()
                                .setSummary(summary)
                                .setDescription("Pet Care Consultation via Google Meet")
                                .setVisibility("public")
                                .setTransparency("transparent")
                                .setStatus("confirmed")
                                .setGuestsCanInviteOthers(true)
                                .setGuestsCanSeeOtherGuests(true);

                // Add attendees to help bypass waiting room
                if (attendeeEmails != null && !attendeeEmails.isEmpty()) {
                        java.util.List<EventAttendee> attendees = new java.util.ArrayList<>();
                        for (String email : attendeeEmails) {
                                if (email != null && email.contains("@")) {
                                        attendees.add(new EventAttendee().setEmail(email));
                                }
                        }
                        event.setAttendees(attendees);
                }

                // Set start/end time (defaulting to 1 hour consultation)
                ZonedDateTime zdtStart = startTime.atZone(ZoneId.systemDefault());
                ZonedDateTime zdtEnd = zdtStart.plusHours(1);

                EventDateTime start = new EventDateTime()
                                .setDateTime(new com.google.api.client.util.DateTime(
                                                zdtStart.toInstant().toEpochMilli()))
                                .setTimeZone(ZoneId.systemDefault().getId());
                event.setStart(start);

                EventDateTime end = new EventDateTime()
                                .setDateTime(new com.google.api.client.util.DateTime(zdtEnd.toInstant().toEpochMilli()))
                                .setTimeZone(ZoneId.systemDefault().getId());
                event.setEnd(end);

                // Add Conference Data (Google Meet)
                ConferenceData conferenceData = new ConferenceData();
                CreateConferenceRequest createConferenceRequest = new CreateConferenceRequest();
                createConferenceRequest.setRequestId(UUID.randomUUID().toString());
                ConferenceSolutionKey conferenceSolutionKey = new ConferenceSolutionKey();
                conferenceSolutionKey.setType("hangoutsMeet");
                createConferenceRequest.setConferenceSolutionKey(conferenceSolutionKey);
                conferenceData.setCreateRequest(createConferenceRequest);
                event.setConferenceData(conferenceData);

                // Insert event
                System.out.println("Inserting event with conferencing and sending invites to: " + attendeeEmails);
                event = service.events().insert("primary", event)
                                .setConferenceDataVersion(1)
                                .setSendUpdates("all")
                                .execute();

                System.out.println("Event created successfully. Link: " + event.getHangoutLink());
                return event.getHangoutLink();
        }
}
