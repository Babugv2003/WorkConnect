package com.workconnect.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Base64;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.workconnect.config.AppProperties;
import com.workconnect.exception.ApiException;

/**
 *
 * FileStorageService
 * The React app sends photos as "data URLs":  data:image/jpeg;base64,/9j/4AAQ...
 * (the browser already resized them, so they are small).
 *
 * We decode the base64 text into bytes, write them into the uploads folder,
 * and return a normal web address like http://localhost:8080/uploads/avatars/3f2a....jpg
 * WebConfig makes that folder available under /uploads/**.
 *
 */

@Service
public class FileStorageService {

	private static final int MAX_BYTES = 3 * 1024 * 1024;

	private final Path uploadRoot;

	private final String publicUrl;

	public FileStorageService(AppProperties appProperties) {
		this.uploadRoot = Paths.get(appProperties.getUploadFolder()).toAbsolutePath();
		this.publicUrl = appProperties.getPublicUrl();
	}

	/**
	 * Saves the photo inside uploads/{folder}/ and returns its URL.
	 * folder is one of: avatars, portfolio, bookings
	 */
	public String savePhoto(String dataUrl, String folder) {
		if (dataUrl == null || !dataUrl.startsWith("data:image/")) {
			throw ApiException.badRequest("That file is not a photo");
		}

		int commaIndex = dataUrl.indexOf(',');
		if (commaIndex < 0) {
			throw ApiException.badRequest("That file is not a photo");
		}
		String header = dataUrl.substring(0, commaIndex);       // data:image/jpeg;base64
		String base64Text = dataUrl.substring(commaIndex + 1);   // the photo itself

		String extension = getExtension(header);

		byte[] bytes;
		try {
			bytes = Base64.getDecoder().decode(base64Text);
		} catch (IllegalArgumentException exception) {
			throw ApiException.badRequest("That file is not a photo");
		}
		if (bytes.length > MAX_BYTES) {
			throw ApiException.badRequest("Photo is too large (max 3 MB)");
		}

		String fileName = UUID.randomUUID() + "." + extension;
		try {
			Path folderPath = uploadRoot.resolve(folder);
			Files.createDirectories(folderPath);
			Files.write(folderPath.resolve(fileName), bytes);
		} catch (IOException exception) {
			throw new IllegalStateException("Could not save the photo", exception);
		}

		return publicUrl + "/uploads/" + folder + "/" + fileName;
	}

	/**
	 * Deletes a photo we saved earlier. Ignores demo photos and outside links.
	 */
	public void deletePhoto(String url) {
		String prefix = publicUrl + "/uploads/";
		if (url == null || !url.startsWith(prefix)) {
			return;
		}
		Path file = uploadRoot.resolve(url.substring(prefix.length())).normalize();
		// Safety check: never delete anything outside the uploads folder
		if (!file.startsWith(uploadRoot)) {
			return;
		}
		try {
			Files.deleteIfExists(file);
		} catch (IOException exception) {
			// Not important: an unused file stays on disk
		}
	}

	private String getExtension(String header) {
		if (header.startsWith("data:image/jpeg") || header.startsWith("data:image/jpg")) {
			return "jpg";
		}
		if (header.startsWith("data:image/png")) {
			return "png";
		}
		if (header.startsWith("data:image/webp")) {
			return "webp";
		}
		throw ApiException.badRequest("Use a JPG, PNG or WEBP photo");
	}
}
