import com.rodiversal.phone.Update;
import java.io.File;

/** base pass mine file: what the phone app does about an update, on this computer */
public class TryUpdate {
    public static void main(String[] a) {
        Update u = Update.look(a[0], a[1], Integer.parseInt(a[2]));
        if (u == null) { System.out.println("NOTHING NEW"); return; }
        try { u.get(a[0], a[1], new File(a[3])); System.out.println("GOT " + u.code + " " + u.name); } catch (Exception e) { System.out.println("REFUSED " + new File(a[3]).exists()); }
    }
}
