import com.mongodb.client.MongoClients;
import com.mongodb.client.MongoCollection;
import com.mongodb.client.MongoDatabase;
import org.bson.Document;

public class DbCheck {
    public static void main(String[] args) {
        try (var mongoClient = MongoClients.create("mongodb://localhost:27017")) {
            MongoDatabase database = mongoClient.getDatabase("freelancemarketplace");
            MongoCollection<Document> collection = database.getCollection("users");
            System.out.println("--- Recent Users ---");
            for (Document doc : collection.find().limit(5)) {
                System.out.println("User: " + doc.get("username") + " | Email: " + doc.get("email"));
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}
