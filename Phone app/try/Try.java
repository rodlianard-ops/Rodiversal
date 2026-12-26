import com.rodiversal.phone.Link;

/** Runs the phone app's own line on this computer: host port code pass door */
public class Try {
    public static void main(String[] a) throws Exception {
        Link l = new Link(a[0], Integer.parseInt(a[1]), a[2], a[3]);
        try { l.test(); } catch (Link.WrongCode e) { System.out.println("WRONG CODE"); return; } catch (Exception e) { System.out.println("NOT REACHED"); return; }
        System.out.println("OPEN " + l.start(Integer.parseInt(a[4]))); System.out.flush();
        Thread.sleep(Long.MAX_VALUE);
    }
}
